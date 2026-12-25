import React from 'react';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginForm from '../../js/react/LoginForm';

describe('LoginForm component', () => {
    test('renders the email, password, and submit controls', () => {
        render(<LoginForm />);

        expect(screen.getByRole('textbox', { name: 'Email' })).toBeVisible();
        expect(screen.getByLabelText('Password')).toBeVisible();
        expect(screen.getByRole('button', { name: 'Log in' })).toBeVisible();
    });

    test('shows the credentials as the user types them', async () => {
        const user = userEvent.setup();
        render(<LoginForm />);
        const email = screen.getByRole('textbox', { name: 'Email' });
        const password = screen.getByLabelText('Password');

        await user.type(email, 'viewer@example.com');
        await user.type(password, 'movie123');

        expect(email).toHaveValue('viewer@example.com');
        expect(password).toHaveValue('movie123');
    });

    test('submits the entered credentials through the onSubmit callback', async () => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<LoginForm onSubmit={onSubmit} />);

        await user.type(screen.getByRole('textbox', { name: 'Email' }), 'viewer@example.com');
        await user.type(screen.getByLabelText('Password'), 'movie123');
        await user.click(screen.getByRole('button', { name: 'Log in' }));

        expect(onSubmit).toHaveBeenCalledTimes(1);
        expect(onSubmit).toHaveBeenCalledWith({ email: 'viewer@example.com', password: 'movie123' });
    });

    test.each([
        ['both fields', '', ''],
        ['email', '', 'movie123'],
        ['password', 'viewer@example.com', '']
    ])('does not submit with missing %s', async (_missing, email, password) => {
        const user = userEvent.setup();
        const onSubmit = jest.fn();
        render(<LoginForm onSubmit={onSubmit} />);

        if (email) await user.type(screen.getByRole('textbox', { name: 'Email' }), email);
        if (password) await user.type(screen.getByLabelText('Password'), password);
        await user.click(screen.getByRole('button', { name: 'Log in' }));

        expect(onSubmit).not.toHaveBeenCalled();
    });
});
