const { isValidEmail, validateRegistration } = require('../../src/main/resources/static/js/validation.js');

const validRegistration = {
    displayName: '  ScreenLog Viewer  ',
    email: '  viewer@example.com  ',
    password: 'movie123'
};

const nameError = 'Please enter your name.';
const emailError = 'Please enter a valid email address.';
const passwordError = 'Password must contain at least 8 characters.';

describe('isValidEmail', () => {
    test.each(['viewer@example.com', '  viewer+movies@example.com  '])('accepts %j', (email) => {
        expect(isValidEmail(email)).toBe(true);
    });

    test.each(['viewer', 'viewer@example', 'viewer @example.com', '', '   ', null, undefined, 42])(
        'rejects %j',
        (email) => {
            expect(isValidEmail(email)).toBe(false);
        }
    );
});

describe('validateRegistration', () => {
    test('accepts a complete registration with an eight-character password', () => {
        expect(validateRegistration(validRegistration)).toEqual({ isValid: true, errors: [] });
    });

    test.each([
        ['a blank name', { displayName: '   ' }, nameError],
        ['an invalid email', { email: 'viewer@example' }, emailError],
        ['a seven-character password', { password: 'movie12' }, passwordError]
    ])('reports %s', (_description, invalidFields, error) => {
        expect(validateRegistration({ ...validRegistration, ...invalidFields })).toEqual({
            isValid: false,
            errors: [error]
        });
    });

    test.each([{}, null, undefined])('reports all required fields for %j', (formData) => {
        expect(validateRegistration(formData)).toEqual({
            isValid: false,
            errors: [nameError, emailError, passwordError]
        });
    });

    test('reports only the missing fields of a partial form', () => {
        expect(validateRegistration({ email: 'viewer@example.com' })).toEqual({
            isValid: false,
            errors: [nameError, passwordError]
        });
    });
});
