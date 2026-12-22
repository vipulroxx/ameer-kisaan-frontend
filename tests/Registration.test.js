import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import Registration from '../auth/Registration';
import { MemoryRouter } from 'react-router-dom';
import { LanguageProvider } from '../i18n';

beforeEach(() => window.localStorage.setItem('ak-lang', 'en'));

const renderForm = (onRegister = jest.fn()) => {
  render(<LanguageProvider><MemoryRouter><Registration onRegister={onRegister} toggleForm={jest.fn()} /></MemoryRouter></LanguageProvider>);
  return onRegister;
};
const fill = (name, value) => fireEvent.change(document.querySelector(`input[name=${name}]`), { target: { name, value } });

it('needs only name, email and password; farm details are optional and folded away', () => {
  const onRegister = renderForm();
  const more = screen.getByRole('button', { name: /Add farm details/ });
  expect(more).toHaveAttribute('aria-expanded', 'false');
  fill('username', 'Asha Devi');
  fill('email', 'asha@example.com');
  fill('password', 'Kheti2024Ranchi');
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
  expect(onRegister).toHaveBeenCalledWith(expect.objectContaining({ username: 'Asha Devi', email: 'asha@example.com' }));
  expect(onRegister.mock.calls[0][0]).not.toHaveProperty('phoneNumber');
});

it('opens the farm details when an optional field needs fixing', () => {
  const onRegister = renderForm();
  fireEvent.click(screen.getByRole('button', { name: /Add farm details/ }));
  fill('phoneNumber', '12345');
  fireEvent.click(screen.getByRole('button', { name: /Add farm details/ })); // fold it away again
  fill('username', 'Asha Devi');
  fill('email', 'asha@example.com');
  fill('password', 'Kheti2024Ranchi');
  fireEvent.click(screen.getByRole('button', { name: 'Create account' }));
  expect(onRegister).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: /Add farm details/ })).toHaveAttribute('aria-expanded', 'true');
});
