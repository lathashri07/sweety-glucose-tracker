import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, test, vi } from 'vitest';
import ReadingForm from '../components/ReadingForm';

describe('ReadingForm', () => {
  test('renders date, all 4 time slots, and glucose value input', () => {
    render(<ReadingForm onSubmit={vi.fn()} />);

    expect(screen.getByLabelText(/date/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/time slot/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/glucose value/i)).toBeInTheDocument();

    const options = screen.getAllByRole('option').map((opt) => opt.textContent);
    expect(options).toEqual([
      'Morning (fasting)',
      'After breakfast',
      'After lunch',
      'After dinner',
    ]);
  });

  test('shows required error when glucose value is empty', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} />);

    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByText('Please enter a glucose value.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('validates glucose value is a whole number between 40 and 600', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} />);
    const valueInput = screen.getByLabelText(/glucose value/i);
    const submitBtn = screen.getByRole('button', { name: /save reading/i });

    for (const invalid of ['39', '601', '120.5']) {
      await user.clear(valueInput);
      await user.type(valueInput, invalid);
      await user.click(submitBtn);

      expect(
        screen.getByText('Value must be between 40 and 600 mg/dl.')
      ).toBeInTheDocument();
      expect(onSubmit).not.toHaveBeenCalled();
    }
  });

  test('shows error when selected date is in the future', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(<ReadingForm onSubmit={onSubmit} />);

    const dateInput = screen.getByLabelText(/date/i);
    const valueInput = screen.getByLabelText(/glucose value/i);

    await user.clear(dateInput);
    await user.type(dateInput, '2099-01-01');
    await user.type(valueInput, '120');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(screen.getByText('Date cannot be in the future.')).toBeInTheDocument();
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('submits valid date, slot, and integer glucose value', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn().mockResolvedValue(undefined);

    render(<ReadingForm defaultDate="2026-10-15" onSubmit={onSubmit} />);

    await user.selectOptions(screen.getByLabelText(/time slot/i), 'after_lunch');
    await user.type(screen.getByLabelText(/glucose value/i), '148');
    await user.click(screen.getByRole('button', { name: /save reading/i }));

    expect(onSubmit).toHaveBeenCalledTimes(1);
    expect(onSubmit).toHaveBeenCalledWith({
      readingDate: '2026-10-15',
      slot: 'after_lunch',
      value: 148,
    });
  });

  test('pre-fills fields in edit mode and displays server validation errors', async () => {
    const user = userEvent.setup();
    const onSubmit = vi.fn();

    render(
      <ReadingForm
        initialReading={{
          id: 12,
          readingDate: '2026-10-15',
          slot: 'after_lunch',
          value: 155,
        }}
        serverError="You already have an After lunch reading for this date."
        onSubmit={onSubmit}
      />
    );

    expect(screen.getByLabelText(/date/i)).toHaveValue('2026-10-15');
    expect(screen.getByLabelText(/time slot/i)).toHaveValue('after_lunch');
    expect(screen.getByLabelText(/glucose value/i)).toHaveValue(155);
    expect(
      screen.getByText('You already have an After lunch reading for this date.')
    ).toBeInTheDocument();

    await user.clear(screen.getByLabelText(/glucose value/i));
    await user.type(screen.getByLabelText(/glucose value/i), '140');
    await user.click(screen.getByRole('button', { name: /update reading/i }));

    expect(onSubmit).toHaveBeenCalledWith({
      readingDate: '2026-10-15',
      slot: 'after_lunch',
      value: 140,
    });
  });
});