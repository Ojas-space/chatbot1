export default function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  return (
    <div className="dialog-backdrop" role="presentation" onMouseDown={(event) => event.target === event.currentTarget && onCancel()}>
      <section className="confirm-dialog" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
        <h2 id="confirm-title">{title}</h2>
        <p>{message}</p>
        <div><button className="dialog-cancel" onClick={onCancel}>Cancel</button><button className="dialog-confirm" onClick={onConfirm}>Clear chat</button></div>
      </section>
    </div>
  );
}
