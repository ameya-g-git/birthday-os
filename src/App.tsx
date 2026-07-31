import logoBubble from './assets/bubble_logo.svg';

export default function App() {
  return (
    <>
      <div className='relative w-screen h-screen'>
        <div
          id='center-logo'
          className='absolute flex flex-col -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 w-200 h-128'
        >
          <div id='logo' className='absolute'>
            <img
              src={logoBubble}
              className='w-full mt-5 ml-4 scale-110 opacity-70'
              alt=''
            />
            <div className='absolute text-medium font-extralight text-[4.5rem] top-19 left-76 tracking-tight -skew-x-15 -skew-y-5'>
              <h1 className='absolute scale-y-90 -skew-x-10'>it's</h1>
              <h1 className='absolute scale-y-90 -skew-x-10 top-11 left-8'>
                almost
              </h1>
              <h1 className='absolute scale-y-90 -left-12 -skew-x-10 top-22'>
                your
              </h1>
              <div className='absolute flex flex-row top-26 -left-57 text-[12rem] *:-mr-5.25 font-pixel mix-blend-hard-light'>
                {'birthday!'.split('').map((letter) => (
                  <div className='relative' key={letter}>
                    <h2 className='birthday-shadow '>{letter}</h2>
                    <h2 data-text={letter} className='birthday-letter'>
                      {letter}
                    </h2>
                  </div>
                ))}
              </div>
            </div>
          </div>
          {/* TODO: clock thing */}
        </div>
      </div>
      <footer className='absolute bottom-0 w-full h-20 bg-medium'></footer>
    </>
  );
}
