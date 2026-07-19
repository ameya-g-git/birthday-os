import logoBubble from './assets/bubble_logo.svg';

export default function App() {
  return (
    <>
      <div className='relative w-screen h-screen'>
        <div
          id='logo'
          className='absolute -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2 w-200 h-128'
        >
          <img src={logoBubble} className='w-full' alt='' />
        </div>
      </div>
      <footer className='absolute bottom-0 w-full h-20 bg-medium'></footer>
    </>
  );
}
