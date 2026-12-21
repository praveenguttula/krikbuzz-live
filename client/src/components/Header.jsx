import { Activity, Trophy } from "lucide-react";

function Header() {
  return (
    <header className="header">
      <div className="logo">
        🏏 Krikbuzz <span>LIVE</span>
      </div>

      <div className="header-right">
        <Activity size={20} />
        <span>Live Cricket Centre</span>
        <Trophy size={20} />
      </div>
    </header>
  );
}

export default Header;