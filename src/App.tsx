import { Route, Routes } from 'react-router-dom'
import { SiteLayout } from './layouts/SiteLayout'
import { HomePage } from './pages/HomePage'
import { CatalogPage } from './pages/CatalogPage'
import { ModelDetailPage } from './pages/ModelDetailPage'
import { AdminPage } from './pages/AdminPage'
import { CatalogProvider } from './context/CatalogContext'
import { FavoritesProvider } from './context/FavoritesContext'
import { FavoritesPage } from './pages/FavoritesPage'
import { ComparePage } from './pages/ComparePage'

export default function App() {
  return (
    <CatalogProvider>
      <FavoritesProvider>
      <Routes>
        <Route path="/admin" element={<AdminPage />} />
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/catalog/:slug" element={<ModelDetailPage />} />
          <Route path="/catalog" element={<CatalogPage />} />
          <Route path="/favorites" element={<FavoritesPage />} />
          <Route path="/compare" element={<ComparePage />} />
          <Route path="*" element={<HomePage />} />
        </Route>
      </Routes>
      </FavoritesProvider>
    </CatalogProvider>
  )
}
