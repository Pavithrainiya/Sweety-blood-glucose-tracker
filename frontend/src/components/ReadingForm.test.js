import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import ReadingForm from './ReadingForm';

describe('ReadingForm', () => {
  test('shows error when glucose value is empty', async () => {
    const onSubmit = jest.fn();
    render(<ReadingForm onSubmit={onSubmit} onCancel={jest.fn()} />);

    fireEvent.click(screen.getByRole('button', { name: /add reading/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Please enter a glucose value.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('rejects out-of-range and decimal glucose values', async () => {
    const onSubmit = jest.fn();
    render(<ReadingForm onSubmit={onSubmit} onCancel={jest.fn()} />);

    const input = screen.getByLabelText(/glucose value/i);

    fireEvent.change(input, { target: { value: '35' } });
    fireEvent.click(screen.getByRole('button', { name: /add reading/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');

    fireEvent.change(input, { target: { value: '620' } });
    fireEvent.click(screen.getByRole('button', { name: /add reading/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');

    fireEvent.change(input, { target: { value: '98.5' } });
    fireEvent.click(screen.getByRole('button', { name: /add reading/i }));
    expect(await screen.findByRole('alert')).toHaveTextContent('Value must be between 40 and 600 mg/dl.');

    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('rejects future date', async () => {
    const onSubmit = jest.fn();
    render(<ReadingForm onSubmit={onSubmit} onCancel={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2099-01-01' } });
    fireEvent.change(screen.getByLabelText(/glucose value/i), { target: { value: '110' } });
    fireEvent.click(screen.getByRole('button', { name: /add reading/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Date cannot be in the future.');
    expect(onSubmit).not.toHaveBeenCalled();
  });

  test('submits valid reading and calls onSubmit', async () => {
    const onSubmit = jest.fn().mockResolvedValue({});
    render(<ReadingForm onSubmit={onSubmit} onCancel={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2026-10-15' } });
    fireEvent.change(screen.getByLabelText(/time slot/i), { target: { value: 'After lunch' } });
    fireEvent.change(screen.getByLabelText(/glucose value/i), { target: { value: '125' } });
    fireEvent.click(screen.getByRole('button', { name: /add reading/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith({
        reading_date: '2026-10-15',
        time_slot: 'After lunch',
        glucose_value: 125,
      });
    });
  });

  test('displays server error returned by onSubmit', async () => {
    const onSubmit = jest.fn().mockRejectedValue({
      response: { data: { error: 'You already have an After lunch reading for this date.' } },
    });
    render(<ReadingForm onSubmit={onSubmit} onCancel={jest.fn()} />);

    fireEvent.change(screen.getByLabelText(/date/i), { target: { value: '2026-10-15' } });
    fireEvent.change(screen.getByLabelText(/time slot/i), { target: { value: 'After lunch' } });
    fireEvent.change(screen.getByLabelText(/glucose value/i), { target: { value: '130' } });
    fireEvent.click(screen.getByRole('button', { name: /add reading/i }));

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'You already have an After lunch reading for this date.'
    );
  });

  test('prefills values and calls onSubmit with id in edit mode', async () => {
    const onSubmit = jest.fn().mockResolvedValue({});
    const existing = {
      id: 7,
      reading_date: '2026-10-15',
      time_slot: 'Morning (fasting)',
      glucose_value: 92,
    };

    render(<ReadingForm reading={existing} onSubmit={onSubmit} onCancel={jest.fn()} />);

    expect(screen.getByLabelText(/glucose value/i)).toHaveValue(92);
    fireEvent.change(screen.getByLabelText(/glucose value/i), { target: { value: '96' } });
    fireEvent.click(screen.getByRole('button', { name: /update reading/i }));

    await waitFor(() => {
      expect(onSubmit).toHaveBeenCalledWith(7, {
        reading_date: '2026-10-15',
        time_slot: 'Morning (fasting)',
        glucose_value: 96,
      });
    });
  });
});
