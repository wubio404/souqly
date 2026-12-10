import { useAuth } from '../auth.jsx';
import { PageHead } from '../components/Page.jsx';
import Report from '../components/Report.jsx';
import useTitle from '../useTitle.js';

const managerial = [
  ['users-by-role', 'Users by role'],
  ['orders', 'Orders and revenue'],
  ['product-prices', 'Product prices by type'],
  ['bookings', 'Bookings by status'],
  ['equipment-prices', 'Hourly rates by equipment type'],
  ['ratings', 'Ratings'],
  ['utilisation', 'Machine utilisation'],
  ['complaints', 'Complaints'],
  ['offers', 'Offers'],
];

const detailed = {
  admin: [
    ['top-storefronts', 'Top brands'],
    ['equipment-performance', 'Equipment performance'],
    ['business-owner-trust', 'Business owner trust'],
    ['monthly-sales', 'Monthly sales'],
  ],
  business_owner: [
    ['top-storefronts', 'My brands'],
    ['top-products', 'Top products'],
    ['monthly-sales', 'Monthly sales'],
  ],
  workshop_owner: [['equipment-performance', 'Equipment performance']],
};

export default function Reports() {
  useTitle('Reports');
  const { user } = useAuth();
  const stats = user.user_type === 'admin' ? managerial : user.user_type === 'workshop_owner' ? [managerial[6]] : [];

  return (
    <section>
      <PageHead title="Reports" sub="Click a column header to sort a table." />
      {stats.length > 0 && (
        <div className="grid wide">
          {stats.map(([name, title]) => (
            <Report key={name} name={name} title={title} role={user.user_type} />
          ))}
        </div>
      )}
      <h2>Detailed reports</h2>
      {detailed[user.user_type].map(([name, title]) => (
        <Report key={name} name={name} title={title} detailed role={user.user_type} />
      ))}
    </section>
  );
}
