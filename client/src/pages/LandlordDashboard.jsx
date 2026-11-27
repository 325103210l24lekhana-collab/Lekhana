import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LandlordDashboard.css';

const LandlordDashboard = () => {
  const { user } = useAuth();

  const navCards = [
    {
      to: '/landlord/listings',
      label: 'My Listings',
      description: 'View and manage all your property listings.',
      icon: '🏠',
    },
    {
      to: '/landlord/listings/new',
      label: 'Add Property',
      description: 'List a new property for rent.',
      icon: '➕',
    },
    {
      to: '/landlord/bookings',
      label: 'Manage Bookings',
      description: 'Review, approve, or reject booking requests.',
      icon: '📋',
    },
  ];

  return (
    <main className="landlord-dashboard-page">
      <div className="landlord-dashboard-hero">
        <h1 className="landlord-dashboard-greeting">
          Welcome back{user?.name ? `, ${user.name}` : ''}!
        </h1>
        <p className="landlord-dashboard-subtitle">
          What would you like to do today?
        </p>
      </div>

      <nav aria-label="Landlord navigation" className="landlord-dashboard-nav">
        <ul className="landlord-dashboard-cards" role="list">
          {navCards.map((card) => (
            <li key={card.to}>
              <Link to={card.to} className="landlord-dashboard-card">
                <span className="landlord-dashboard-card__icon" aria-hidden="true">
                  {card.icon}
                </span>
                <span className="landlord-dashboard-card__label">{card.label}</span>
                <span className="landlord-dashboard-card__desc">{card.description}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  );
};

export default LandlordDashboard;
