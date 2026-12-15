import { useParams, Link } from 'react-router';
import { useVendor } from '../hooks/useVendor.js';
import MenuList from '../components/MenuList.jsx';
import { Loading, ErrorMessage } from '../components/Status.jsx';

export default function VendorPage() {
  const { id } = useParams();
  const { vendor, menu, loading, error } = useVendor(id);

  if (loading) return <Loading />;
  if (error) {
    return (
      <ErrorMessage
        message={error}
        onRetry={() => window.location.reload()}
      />
    );
  }

  if (!vendor) {
    return (
      <div className="card">
        <h2>Vendor not found</h2>
        <p className="muted">The requested stall does not exist.</p>
        <Link
          to="/"
          className="btn"
          style={{ display: 'inline-block', width: 'auto' }}
        >
          Back to vendors
        </Link>
      </div>
    );
  }

  const items = menu.map((item) => ({
  ...item,
  vendorId: vendor.id,
  vendorName: vendor.name,
  vendorOwnerUid: vendor.ownerUid ?? null,
  }));

  return (
    <section>
      <Link
        to="/"
        style={{ textDecoration: 'none', color: '#00684a', fontWeight: 'bold' }}
      >
        &larr; All vendors
      </Link>
      <h2 style={{ marginTop: '1rem' }}>Menu: {vendor.name}</h2>
      <p className="muted">
        {vendor.location} &bull; {vendor.openHours}
      </p>
      <MenuList items={items} />
    </section>
  );
}