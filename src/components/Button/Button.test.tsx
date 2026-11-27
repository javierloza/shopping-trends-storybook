import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Button } from './Button';

describe('Button', () => {
  it('renders the label with BEM modifier classes', () => {
    render(<Button label="Buy" variant="secondary" />);
    expect(screen.getByRole('button', { name: 'Buy' })).toHaveClass(
      'button',
      'button--secondary',
    );
  });

  it('calls onClick', async () => {
    const onClick = jest.fn();
    render(<Button label="Buy" onClick={onClick} />);
    await userEvent.click(screen.getByRole('button', { name: 'Buy' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});
