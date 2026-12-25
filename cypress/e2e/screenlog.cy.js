const byTestId = (id) => `[data-cy="${id}"]`;

function expectPage(path) {
    cy.location('pathname').should((pathname) => {
        expect(pathname.split(';')[0]).to.equal(path);
    });
}

describe('ScreenLog main user journey', () => {
    it('registers, logs in, searches, views details, and updates a watchlist item', () => {
        const email = `viewer-${globalThis.crypto.randomUUID()}@example.com`;
        const password = 'screenlog-test-password';
        const displayName = 'ScreenLog Viewer';
        const arrivalCard = `${byTestId('movie-card')}[data-title-id="arrival"]`;
        const arrivalWatchlistItem = `${byTestId('watchlist-item')}[data-title-id="arrival"]`;

        cy.log('Register a new user');
        cy.visit('/register');
        cy.get(byTestId('register-form')).within(() => {
            cy.get(byTestId('name-input')).type(displayName);
            cy.get(byTestId('email-input')).type(email);
            cy.get(byTestId('password-input')).type(password, { log: false });
            cy.get(byTestId('register-submit')).click();
        });
        expectPage('/catalog');
        cy.contains('[role="status"]', 'Your account is ready.').should('be.visible');

        cy.log('Log out and log back in');
        cy.get(byTestId('logout-button')).click();
        expectPage('/login');
        cy.get(byTestId('login-form')).within(() => {
            cy.get(byTestId('email-input')).type(email);
            cy.get(byTestId('password-input')).type(password, { log: false });
            cy.get(byTestId('login-submit')).click();
        });
        expectPage('/catalog');
        cy.contains(`Hi, ${displayName}`).should('be.visible');

        cy.log('Search the catalog for Arrival');
        cy.get(byTestId('search-form')).within(() => {
            cy.get(byTestId('search-input')).type('Arrival');
            cy.get(byTestId('search-submit')).click();
        });
        cy.location('search').should('include', 'q=Arrival');
        cy.get(arrivalCard).should('be.visible').and('contain.text', 'Arrival');

        cy.log('Confirm Quick View displays data from the title API');
        cy.intercept('GET', '/api/titles/arrival').as('arrivalDetails');
        cy.get(arrivalCard).find(byTestId('details-button')).click();
        cy.wait('@arrivalDetails').its('response').then(({ statusCode, body }) => {
            expect(statusCode).to.equal(200);
            expect(body).to.include({ id: 'arrival', title: 'Arrival', creator: 'Denis Villeneuve' });
            expect(body.synopsis).to.be.a('string').and.not.be.empty;
            cy.get(byTestId('dialog-title')).should('be.visible').and('have.text', body.title);
            cy.get(byTestId('dialog-title')).closest('dialog').within(() => {
                cy.contains(body.synopsis).should('be.visible');
                cy.contains(body.creator).should('be.visible');
                cy.get(byTestId('dialog-close')).click();
            });
        });

        cy.log('Add Arrival to the watchlist and save its completed status');
        cy.get(arrivalCard).find(byTestId('add-watchlist-button')).click();
        cy.contains('[role="status"]', 'Added to your watchlist.').should('be.visible');
        cy.get(byTestId('watchlist-link')).click();
        expectPage('/watchlist');
        cy.get(arrivalWatchlistItem).should('contain.text', 'Arrival').within(() => {
            cy.get(byTestId('status-select')).should('have.value', 'PLAN_TO_WATCH').select('COMPLETED');
            cy.get(byTestId('save-status-button')).click();
        });
        cy.contains('[role="status"]', 'Watch status updated.').should('be.visible');
        cy.reload();
        cy.get(arrivalWatchlistItem).find(byTestId('status-select')).should('have.value', 'COMPLETED');
    });
});
