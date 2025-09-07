import React from 'react';
import pixelCharacter from 'figma:asset/0a423d5a08bf0d3e2da5246f3ceab8c665bc4369.png';

export default function App() {
  return (
    <div className="min-h-screen bg-gray-300 flex items-center justify-center p-4">
      <div className="gameboy-shell w-[430px] h-[750px] p-5 flex flex-col justify-between relative">
        {/* Power LED and cartridge slot */}
        <div className="flex justify-between items-center h-[30px]">
          <div className="w-1/3"></div>
          <div className="h-2 w-16 bg-gray-400 border border-gray-500 rounded-sm"></div>
          <div className="w-1/3"></div>
        </div>

        {/* Main screen area */}
        <div className="flex-grow flex flex-col items-center">
          <div className="screen-bezel w-full max-w-sm mt-2">
            <div className="screen-lcd w-full h-[400px] p-2 flex flex-col items-center">
              {/* Main content area */}
              <div className="flex flex-col items-center space-y-4 mt-4">
                {/* Avatar */}
                <div className="pixel-border p-1 bg-[var(--color-light)]">
                  <img 
                    alt="Pixelated Game Boy character" 
                    className="w-52 h-52 object-contain border-4 border-transparent pixelated-image" 
                    src={pixelCharacter}
                  />
                </div>

                {/* Menu buttons */}
                <div className="w-44 text-center space-y-1">
                  <button className="pixel-button py-0.5 text-xl w-full cursor-pointer hover:opacity-80 transition-opacity">
                    ACTIVITY
                  </button>
                  <button className="pixel-button py-0.5 text-xl w-full cursor-pointer hover:opacity-80 transition-opacity">
                    BATTLE
                  </button>
                  <button className="pixel-button py-0.5 text-xl w-full cursor-pointer hover:opacity-80 transition-opacity">
                    SETTINGS
                  </button>
                </div>
              </div>
            </div>
            
            {/* Stats below LCD */}
            <div className="w-full grid grid-cols-3 gap-1 mt-2 px-2">
              <div className="stat-box p-0.5 text-center">
                <div className="pixel-text text-base leading-tight">STEPS</div>
                <div className="pixel-text text-2xl">7,560</div>
              </div>
              <div className="stat-box p-0.5 text-center">
                <div className="pixel-text text-base leading-tight">CALORIES</div>
                <div className="pixel-text text-2xl">356</div>
              </div>
              <div className="stat-box p-0.5 text-center">
                <div className="pixel-text text-base leading-tight">WORKOUT</div>
                <div className="pixel-text text-2xl">32<span className="text-lg align-top">min</span></div>
              </div>
            </div>
          </div>
        </div>

        {/* Controls section */}
        <div className="h-[180px] flex items-end justify-between px-4 pb-4">
          {/* D-pad */}
          <div className="d-pad cursor-pointer hover:opacity-80 transition-opacity"></div>

          <div className="flex items-center space-x-12">
            {/* Start/Select buttons */}
            <div className="flex flex-col items-center justify-center space-y-4 start-select-container">
              <button className="start-select-button cursor-pointer hover:opacity-80 transition-opacity"></button>
              <button className="start-select-button cursor-pointer hover:opacity-80 transition-opacity"></button>
            </div>

            {/* A/B buttons */}
            <div className="flex items-center space-x-4 -mb-2">
              <button className="button-ab cursor-pointer hover:scale-95 transition-transform active:shadow-none">
                B
              </button>
              <button className="button-ab cursor-pointer hover:scale-95 transition-transform active:shadow-none">
                A
              </button>
            </div>
          </div>
        </div>

        {/* Speaker grills */}
        <div className="h-[20px] flex justify-end pr-8">
          <div className="speaker-grill flex justify-between">
            <div className="speaker-slit"></div>
            <div className="speaker-slit"></div>
            <div className="speaker-slit"></div>
            <div className="speaker-slit"></div>
            <div className="speaker-slit"></div>
            <div className="speaker-slit"></div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .gameboy-shell {
          background-color: #E5E7EB;
          border-radius: 20px 20px 80px 20px;
          box-shadow: inset -10px -10px 0px 0px rgba(0,0,0,0.1), inset 10px 10px 0px 0px rgba(255,255,255,0.2);
          border: 2px solid #9ca3af;
        }

        .screen-bezel {
          background-color: #4B5563;
          border-radius: 10px;
          padding: 24px;
          border: 2px solid #374151;
        }

        .screen-lcd {
          background-color: var(--color-lightest);
          color: var(--color-darkest);
          border-style: solid;
          border-width: 4px;
          border-color: var(--color-light) var(--color-dark) var(--color-dark) var(--color-light);
        }

        .pixel-text {
          font-family: 'VT323', monospace;
          text-transform: uppercase;
        }

        .pixel-border {
          border: 4px solid var(--color-darkest);
          background-color: var(--color-light);
          box-shadow: inset 2px 2px 0 var(--color-lightest), inset -2px -2px 0 var(--color-dark);
        }

        .pixel-button {
          border: 4px solid var(--color-darkest);
          background-color: var(--color-light);
          box-shadow: inset 2px 2px 0 var(--color-lightest), inset -2px -2px 0 var(--color-dark);
          color: var(--color-darkest);
          text-align: center;
          font-family: 'VT323', monospace;
          text-transform: uppercase;
        }

        .stat-box {
          background-color: var(--color-light);
          border: 4px solid var(--color-darkest);
          box-shadow: inset 2px 2px 0 var(--color-lightest), inset -2px -2px 0 var(--color-dark);
          color: var(--color-darkest);
        }

        .d-pad {
          background-color: #374151;
          position: relative;
          width: 80px;
          height: 80px;
          border-radius: 5px;
        }

        .d-pad::before, .d-pad::after {
          content: '';
          position: absolute;
          background-color: #374151;
          border-radius: 5px;
        }

        .d-pad::before {
          width: 100%;
          height: 33.33%;
          top: 33.33%;
          left: 0;
        }

        .d-pad::after {
          height: 100%;
          width: 33.33%;
          left: 33.33%;
          top: 0;
        }

        .button-ab {
          width: 50px;
          height: 50px;
          border-radius: 50%;
          background-color: #A32A62;
          color: white;
          display: flex;
          align-items: center;
          justify-content: center;
          font-family: sans-serif;
          font-weight: bold;
          border: 2px solid #450a0a;
          box-shadow: 0 4px #78184a;
        }

        .start-select-container {
          transform: rotate(-20deg);
        }

        .start-select-button {
          background-color: #374151;
          width: 40px;
          height: 10px;
          border-radius: 5px;
          border: 1px solid #1f2937;
        }

        .speaker-grill {
          transform: rotate(-20deg);
          width: 50px;
          height: 10px;
        }

        .speaker-slit {
          height: 100%;
          width: 4px;
          background-color: rgba(0,0,0,0.1);
        }

        .pixelated-image {
          image-rendering: pixelated;
          image-rendering: -moz-crisp-edges;
          image-rendering: crisp-edges;
        }

        :root {
          --color-darkest: #0F380F;
          --color-dark: #306230;
          --color-light: #8BAC0F;
          --color-lightest: #9BBC0F;
        }
      `}</style>

      <link href="https://fonts.googleapis.com/css2?family=VT323&display=swap" rel="stylesheet" />
    </div>
  );
}