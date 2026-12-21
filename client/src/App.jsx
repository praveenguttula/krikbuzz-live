import Header from "./components/Header";
import Scoreboard from "./components/Scoreboard";
import "./App.css";

function App() {
  return (
    <div className="app">
      <Header />

      <main className="main-container">
        <Scoreboard />
      </main>
    </div>
  );
}

export default App;