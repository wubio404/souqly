import { api } from '../api.js';
import { Field, Form } from './Form.jsx';

const scores = [['5', '5 · Excellent'], ['4', '4 · Good'], ['3', '3 · Okay'], ['2', '2 · Poor'], ['1', '1 · Bad']];

export default function RateForm({ path, label = 'Rate', onDone }) {
  const submit = async (v) => {
    await api.post(path, { rating: Number(v.rating), comment: v.comment || undefined });
    onDone();
  };

  return (
    <details className="pop">
      <summary>{label}</summary>
      <Form submitLabel="Submit rating" onSubmit={submit}>
        <Field label="Rating" name="rating" options={scores} />
        <Field label="Comment" name="comment" textarea />
      </Form>
    </details>
  );
}
