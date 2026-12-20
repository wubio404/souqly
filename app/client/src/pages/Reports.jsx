import { useAuth } from '../auth.jsx';
import { PageHead } from '../components/Page.jsx';
import Report from '../components/Report.jsx';
import useTitle from '../useTitle.js';

const adminExecutiveKpis = [
  ['orders', 'Orders & revenue', 'Completed and active product order volume and order values'],
  ['offers', 'Requests & offers', 'Marketplace request activity, offer response rate, and pricing'],
];

const adminExecutivePair = [
  ['utilisation', 'Machine utilisation', 'Booked hours against total published slot capacity'],
  ['complaints', 'Complaints & disputes', 'Dispute status distribution and average age of open cases'],
];

const adminHealthPair = [
  ['users-by-role', 'Users by role', 'Account counts and recent 30-day growth'],
  ['ratings', 'Ratings overview', 'Average ratings and volume by review category'],
];

const adminHealthWide = [
  ['bookings', 'Bookings by status', 'Booking counts, average duration, and average value by status'],
];

const detailed = {
  admin: [
    ['top-storefronts', 'Top brands', 'Orders, units sold, revenue, and ratings ranked by revenue'],
    ['equipment-performance', 'Equipment performance', 'Bookings, rented hours, revenue, and ratings per machine'],
    ['business-owner-trust', 'Business owner trust', 'Booking reliability, complaints, ratings, and trust scores'],
    ['monthly-sales', 'Monthly sales', 'Monthly order volume and revenue per brand'],
    ['product-prices', 'Product prices by type', 'Listed product count and price range per category'],
    ['equipment-prices', 'Hourly rates by equipment type', 'Listed machine count and hourly rate range per type'],
  ],
  business_owner: [
    ['top-storefronts', 'My brands', 'Orders, units sold, revenue, and ratings per storefront'],
    ['top-products', 'Top products', 'Best-selling listed products by units sold'],
    ['monthly-sales', 'Monthly sales', 'Monthly order volume and revenue per storefront'],
  ],
  workshop_owner: [
    ['equipment-performance', 'Equipment performance', 'Bookings, rented hours, revenue, and ratings per machine'],
  ],
};

function ReportSection({ title, subtitle, children }) {
  return (
    <section className="report-section">
      <div className="report-section-head">
        <h2>{title}</h2>
        {subtitle && <p className="muted caption">{subtitle}</p>}
      </div>
      {children}
    </section>
  );
}

export default function Reports() {
  useTitle('Reports');
  const { user } = useAuth();
  const isAdmin = user.user_type === 'admin';
  const isWorkshop = user.user_type === 'workshop_owner';

  return (
    <section className="reports-page">
      <PageHead
        title="Reports"
        sub={
          isAdmin
            ? 'Platform-wide executive overview followed by detailed operational breakdowns.'
            : isWorkshop
              ? 'Slot utilisation summary and per-machine rental performance.'
              : 'Sales, storefront, and product performance across your brands.'
        }
      />

      {isAdmin && (
        <>
          <ReportSection
            title="Executive overview"
            subtitle="High-level KPIs across orders, offers, machine utilisation, and disputes."
          >
            <div className="report-stack">
              {adminExecutiveKpis.map(([name, title, subtitle]) => (
                <Report key={name} name={name} title={title} subtitle={subtitle} compact />
              ))}
              <div className="report-pair-grid kpi-pair">
                {adminExecutivePair.map(([name, title, subtitle]) => (
                  <Report key={name} name={name} title={title} subtitle={subtitle} compact />
                ))}
              </div>
            </div>
          </ReportSection>

          <ReportSection
            title="Platform health & growth"
            subtitle="User distribution, review sentiment, and booking status breakdown."
          >
            <div className="report-stack">
              <div className="report-pair-grid">
                {adminHealthPair.map(([name, title, subtitle]) => (
                  <Report key={name} name={name} title={title} subtitle={subtitle} compact />
                ))}
              </div>
              {adminHealthWide.map(([name, title, subtitle]) => (
                <Report key={name} name={name} title={title} subtitle={subtitle} compact />
              ))}
            </div>
          </ReportSection>
        </>
      )}

      {isWorkshop && (
        <ReportSection
          title="Executive overview"
          subtitle="Booked hours relative to your published availability slots."
        >
          <Report name="utilisation" title="Machine utilisation" compact />
        </ReportSection>
      )}

      <ReportSection
        title="Detailed breakdowns"
        subtitle={
          isAdmin
            ? 'Granular operational tables across brands, machines, business owners, and pricing.'
            : undefined
        }
      >
        <div className="report-stack">
          {detailed[user.user_type].map(([name, title, subtitle]) => (
            <Report key={name} name={name} title={title} subtitle={subtitle} detailed compact />
          ))}
        </div>
      </ReportSection>
    </section>
  );
}
