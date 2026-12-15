// @vitest-environment happy-dom
import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { AdminImageInput } from './AdminImageInput';

afterEach(cleanup);

function renderInForm(value: string, allowRelativePath?: boolean) {
  render(
    <form data-testid="form">
      <AdminImageInput label="Foto" value={value} onChange={vi.fn()} allowRelativePath={allowRelativePath} />
    </form>,
  );
  return {
    input: screen.getByLabelText(/Foto/, { selector: 'input' }) as HTMLInputElement,
    form: screen.getByTestId('form') as HTMLFormElement,
  };
}

describe('AdminImageInput URL field', () => {
  it.each(['/uploads/170-foto.jpg', 'bukan url'])(
    'keeps native type="url" validation by default (e.g. portfolio cover) for %s',
    (value) => {
      const { input, form } = renderInForm(value);
      expect(input.type).toBe('url');
      expect(form.checkValidity()).toBe(false);
    },
  );

  it('still accepts absolute URLs by default', () => {
    const { form } = renderInForm('https://abcd.supabase.co/storage/v1/object/public/satukelas-media/a.jpg');
    expect(form.checkValidity()).toBe(true);
  });

  it('accepts relative upload paths only when allowRelativePath is set', () => {
    const { input, form } = renderInForm('/uploads/170-foto.jpg', true);
    expect(input.type).toBe('text');
    expect(input.inputMode).toBe('url');
    expect(form.checkValidity()).toBe(true);
  });
});
