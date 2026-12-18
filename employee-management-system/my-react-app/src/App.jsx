import { useState } from 'react'
import { ChevronDown, LogOut, MapPin, UserRound } from 'lucide-react'
import Home from './components/Home.jsx'
import Login from './components/Login.jsx'
import Signup from './components/Signup.jsx'
import './App.css'

function App() {
  const [page, setPage] = useState('home')
  const [category, setCategory] = useState('All')
  const [foodMenuOpen, setFoodMenuOpen] = useState(false)
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('zomato-user')
    return savedUser ? JSON.parse(savedUser) : null
  })

  const navigate = (nextPage) => {
    setPage(nextPage)
    setFoodMenuOpen(false)
  }

  const chooseCategory = (nextCategory) => {
    setCategory(nextCategory)
    setPage('home')
    setFoodMenuOpen(false)
  }

  const completeAuth = (nextUser) => {
    localStorage.setItem('zomato-user', JSON.stringify(nextUser))
    setUser(nextUser)
    setPage('home')
  }

  const signout = () => {
    localStorage.removeItem('zomato-user')
    setUser(null)
  }

  return (
    <div className="app-shell">
      <nav className="navbar navbar-expand-lg food-navbar" aria-label="Main navigation">
        <div className="container-fluid px-0">
          <button className="brand-wordmark" type="button" onClick={() => navigate('home')} aria-label="Zomato home">
            zomato<span>.</span>
          </button>

          <div className="location-pill d-none d-md-flex">
            <MapPin size={17} aria-hidden="true" />
            <span>New Delhi, India</span>
            <ChevronDown size={15} aria-hidden="true" />
          </div>

          <div className="navbar-actions">
            <button className="nav-text-button active" type="button" onClick={() => navigate('home')}>Home</button>
            <div className="food-dropdown-wrap">
              <button
                className="nav-text-button d-flex align-items-center gap-1"
                type="button"
                onClick={() => setFoodMenuOpen((open) => !open)}
                aria-expanded={foodMenuOpen}
              >
                Food <ChevronDown size={14} aria-hidden="true" />
              </button>
              {foodMenuOpen && (
                <div className="food-menu">
                  {['All', 'Veg', 'Non-Veg'].map((item) => (
                    <button className={category === item ? 'active' : ''} type="button" key={item} onClick={() => chooseCategory(item)}>
                      <span className={`food-symbol ${item.toLowerCase()}`} aria-hidden="true" />
                      {item === 'All' ? 'All food' : item}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <span className="nav-divider d-none d-lg-block" />
            {user ? (
              <button className="user-button" type="button" onClick={signout} title="Sign out">
                <UserRound size={17} /> Hi, {user.name} <LogOut size={14} />
              </button>
            ) : (
              <>
                <button className="btn nav-login" type="button" onClick={() => navigate('login')}>Log in</button>
                <button className="btn nav-signup" type="button" onClick={() => navigate('signup')}>Sign up</button>
              </>
            )}
          </div>
        </div>
      </nav>

      {page === 'home' && <Home selectedCategory={category} onCategoryChange={setCategory} />}
      {page === 'login' && <Login onLogin={(email) => completeAuth({ name: email.split('@')[0], email })} onNavigate={navigate} />}
      {page === 'signup' && <Signup onSignup={(name, email) => completeAuth({ name, email })} onNavigate={navigate} />}
    </div>
  )
}

export default App
