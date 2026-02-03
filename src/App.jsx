import './App.css'
import SkullTracker from './SkullTracker.jsx'

function App() {
    return (
        <>
            <div className="App">
                <SkullTracker />
                <header className="App-header">
                    <h1>Skull OverWatch</h1>
                </header>
                <main className="App-main">
                    <div className="buttonsContainer" id="buttons-container1">
                        <button>first</button>
                        <button>second</button>
                    </div>

                    <div className="buttonsContainer" id="buttons-container2">
                        <button>third</button>
                        <button>fourth</button>
                    </div>
                </main>
                <footer className="App-footer"></footer>
            </div>
        </>
    )
}

export default App
