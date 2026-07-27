import { Fragment } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { publicRoute } from './Routes';
import DefaultLayout from './Layout/DefaultLayout';
function App() {
  return (
    <Router>
      <Routes>
        {publicRoute.map((route, index) => {
          // Nếu layout = null, dùng Fragment (không bọc gì cả), ngược lại dùng DefaultLayout
          const Layout = route.layout === null ? Fragment : DefaultLayout;
          const Page = route.component;

          return (
            <Route
              key={index}
              path={route.path}
              element={
                <Layout>
                  <Page />
                </Layout>
              }
            />
          );
        })}
      </Routes>
    </Router>
  );
}

export default App;