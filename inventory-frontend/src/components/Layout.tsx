import { NavLink, Outlet } from 'react-router-dom';

const outerStyle = {
  display: 'flex',
  minHeight: '100vh',
};

const sidebarStyle = {
  width: 220,
  background: '#1e293b',
  padding: 16,
};

const titleStyle = {
  color: '#f8fafc',
  marginTop: 15,
  marginBottom: 20,
  fontSize: 30,
  

};

const linkStyle = {
  display: 'block',
  color: '#cbd5e1',
  textDecoration: 'none',
  padding: '20px 24px',
  marginBottom: 8,
  borderRadius: 8,
  background: '#334155',
  fontSize: 16,
};

const activeLinkStyle = {
  ...linkStyle,
  background: '#38bdf8',
  color: '#0f172a',
};

const mainStyle = {
  flex: 1,
  padding: 20,
  background: '#f1f5f9',
};

function Layout() {
  return (
    <div style={outerStyle}>
      <nav style={sidebarStyle}>
        <h3 style={titleStyle}>Inventory</h3>

        <NavLink
          to="/dashboard"
          style={({ isActive }) => (isActive ? activeLinkStyle : linkStyle)}
        >
          Dashboard
        </NavLink>

        <NavLink
          to="/products"
          style={({ isActive }) => (isActive ? activeLinkStyle : linkStyle)}
        >
          Products
        </NavLink>

        <NavLink
          to="/stock-movements"
          style={({ isActive }) => (isActive ? activeLinkStyle : linkStyle)}
        >
          Stock Movements
        </NavLink>

        <NavLink
          to="/orders"
          style={({ isActive }) => (isActive ? activeLinkStyle : linkStyle)}
        >
          Orders
        </NavLink>

        <NavLink
  to="/low-stock"
  style={({ isActive }) => (isActive ? activeLinkStyle : linkStyle)}
>
  Low Stock
</NavLink>
      </nav>

      <main style={mainStyle}>
        <Outlet />
      </main>
    </div>
  );
}

export default Layout;