import { Activity, Trophy, LogIn, LogOut } from "lucide-react";

function Header({ user, onLoginClick, onLogout }) {
  return (
    <header className="header">
      <div className="logo">
        🏏 Krikbuzz <span>LIVE</span>
      </div>

      <div className="header-right">
        <Activity size={20} />
        <span>Live Cricket Centre</span>
        <Trophy size={20} />

        {user ? (
          <>
            <span>{user.name}</span>
            <button onClick={onLogout}>
              <LogOut size={16} />
              Logout
            </button>
          </>
        ) : (
          <button onClick={onLoginClick}>
            <LogIn size={16} />
            Login
          </button>
        )}
      </div>
    </header>
  );
}

export default Header;