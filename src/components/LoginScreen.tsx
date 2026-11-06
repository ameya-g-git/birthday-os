import { AnimatePresence, motion } from 'motion/react';
import { useState } from 'react';
import { createPortal } from 'react-dom';
import Button from './Button';
import ccIcon from '/assets/img/chatbot/cc_icon.png';
import jerryIcon from '/assets/img/bg/jerry.png';
import { useKeyPress } from '../hooks/useKeyPress';

interface props {
  showSignIn: boolean;
  setShowSignIn: (b: boolean) => void;
  currUser: 'cc' | 'jerry';
  setCurrUser: (u: 'cc' | 'jerry') => void;
}

export default function LoginScreen({ showSignIn, setShowSignIn, currUser, setCurrUser }: props) {
  const [showHint, setShowHint] = useState(false);
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState(currUser === 'jerry' ? 'ILoveMyCh33se12!' : '');
  const [fieldEdited, setFieldEdited] = useState(false);

  if (!fieldEdited && !showHint) {
    setUsername(currUser);
    setPassword(currUser === 'jerry' ? 'ILoveMyCh33se12!' : '');
    setFieldEdited(true);
  }

  function submitInfo() {
    if (username === 'cc' && password.length > 0) {
      setCurrUser('cc');
      setShowSignIn(false);
      setUsername('');
      setPassword('');
      setShowHint(false);
    } else if (username === 'jerry' && password === 'ILoveMyCh33se12!') {
      setCurrUser('jerry');
      setShowSignIn(false);
      setUsername('');
      setPassword('');
      setShowHint(false);
    } else {
      setShowHint(true);
    }
    setFieldEdited(false);
  }

  useKeyPress('Enter', () => {
    if (showSignIn) submitInfo();
  });

  return createPortal(
    <AnimatePresence>
      {showSignIn && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed top-0 left-0 flex flex-col items-center justify-center w-full h-full gap-8 bg-dark/50 z-99 backdrop-blur-lg"
        >
          <img src={currUser === 'cc' ? ccIcon : jerryIcon} className="w-40 p-2 rounded-full bubble" alt="" />
          <div className="flex flex-col items-center gap-4">
            <div className="relative flex items-center gap-0">
              <input
                type="text"
                name=""
                placeholder="username"
                value={username}
                onChange={(e) => {
                  setUsername(e.target.value);
                }}
                id=""
              />
              {showHint && username.length === 0 && (
                <div className="absolute flex items-center justify-center text-2xl font-bold border-2 rounded-full h-3/4 aspect-square right-2 border-light/25 text-light/25">
                  !
                </div>
              )}
            </div>
            <div className="relative flex items-center">
              <input
                type="password"
                name=""
                placeholder="password"
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                }}
                id=""
              />
              {showHint && password.length === 0 && (
                <div className="absolute flex items-center justify-center text-2xl font-bold border-2 rounded-full h-3/4 aspect-square right-2 border-light/25 text-light/25">
                  !
                </div>
              )}
            </div>
          </div>
          <Button onClick={() => submitInfo()} className="p-2 px-4 rounded-t-full rounded-b-full">
            <span className="text-2xl font-clock text-medium">log in</span>
          </Button>
          {showHint && <span className="text-lg text-light/40">hint: username = 'cc', any password is fine</span>}
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
