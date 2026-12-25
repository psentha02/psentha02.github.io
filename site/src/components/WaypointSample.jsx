// Invented rows that show the shape of the tool. Nothing here comes from the real system.
const ORDERS = [
  ['WP-101', 'Virtualization', 'Vendor quotes', 'Site A', 'Quote expires in 5 days'],
  ['WP-102', 'Storage', 'ERP approvals', 'Site B', 'Waiting on approval'],
  ['WP-103', 'Virtual desktop', 'Shipping', 'Site A', 'Pre-check power and space'],
  ['WP-104', 'Virtualization', 'Testing', 'Site C', 'Handover next'],
];

export const WaypointSample = () => (
  <figure className="sample">
    <figcaption><strong>Sample data</strong>A simplified mock-up, not the real tool.</figcaption>
    <div className="scroll" tabIndex={0} role="region" aria-label="Sample order tracker">
      <table>
        <thead><tr>{['Order', 'Category', 'Status', 'Location', 'Next step'].map((h) => <th key={h} scope="col">{h}</th>)}</tr></thead>
        <tbody>{ORDERS.map(([id, category, status, site, next]) => (
          <tr key={id}><td>{id}</td><td>{category}</td><td><span className="status">{status}</span></td><td>{site}</td><td>{next}</td></tr>
        ))}</tbody>
      </table>
    </div>
    <div className="talk">
      <p className="q">Can you renew the quote on WP-101?</p>
      <p>That quote expires in 5 days. I can ask the vendor for a new one.</p>
      <p className="approve"><strong>Needs your approval:</strong> send a quote request for WP-101.</p>
    </div>
  </figure>
);
