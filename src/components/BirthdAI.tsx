import { AnimatePresence, motion, stagger } from 'motion/react';
import { useContext, useEffect, useRef, useState } from 'react';

import birthdai from '/assets/img/chatbot/birthdai.png';
import ccIcon from '/assets/img/chatbot/cc_icon.png';
import jerry from '/assets/img/chatbot/jerry.png';
import msgHeader from '/assets/img/chatbot/messengerheader.png';
import send from '/assets/img/chatbot/send.svg';

import DesktopIcon from './DesktopIcon';
import Button from './Button';
import { useChatbot } from '../hooks/useChatbot';
import { MousePosition } from '../context/MousePosition';
import { useKeyPress } from '../hooks/useKeyPress';

interface props {
  className?: string;
  moveToTop?: () => void;
}

export default function BirthdAI({ className, moveToTop }: props) {
  const [showLLMDisclaimer, setShowLLMDisclaimer] = useState(false);
  const [waitingForResponse, setWaitingForResponse] = useState(false); // when the user is waiting for the response to load
  const [typeIndex, setTypeIndex] = useState(0); // used to simulate a typing effect on responses

  const msgTextRef = useRef<HTMLTextAreaElement>(null);
  const chatRef = useRef<HTMLDivElement>(null);
  const mousePosition = useContext(MousePosition);

  const {
    updateMessage,
    sendMessage,
    addResponse,
    setTyping,
    setChatbotState,
    addInfo,
    chatbotState: { msgChain, user, chatbot },
  } = useChatbot();

  useKeyPress('Enter', (e) => {
    if (!e.shiftKey) e.preventDefault();
    if (chatbot.state === 'done' && !e.shiftKey) sendMessage();
  });

  // updating info for use by the chatbot
  useEffect(() => {
    const currSongLS = localStorage.getItem('cc-currSong');
    addInfo({ mousePosition });

    if (currSongLS) {
      const currSong = JSON.parse(currSongLS);

      if (
        typeof currSong === 'object' &&
        currSong['title'] &&
        typeof currSong.title === 'string' &&
        currSong['artist'] &&
        typeof currSong.artist === 'string'
      )
        addInfo({ song: { title: currSong.title, artist: currSong.artist } });
    }
  }, [addInfo, mousePosition]);

  // simulating typing with timeouts
  useEffect(() => {
    const lastMsg = msgChain[msgChain.length - 1];

    if (chatbot.state === 'typing' && lastMsg.from !== 'user') {
      if (typeIndex < lastMsg.msg.length) {
        let additionalTimeout = 0; // to add pauses after punctuation

        // check for puncutation and add the necessary timing
        if (/[.,?!] /.test(lastMsg.msg.slice(typeIndex - 1, typeIndex + 1))) {
          const punct = lastMsg.msg[typeIndex - 1];

          if (punct == ',') additionalTimeout = 200;
          else if (punct == '.') additionalTimeout = 500;
          else if (punct == '!') additionalTimeout = 500;
          else if (punct == '?') additionalTimeout = 500;
        }

        setTimeout(() => {
          setTypeIndex((prev) => prev + 1);
        }, 15 + additionalTimeout);
      } else {
        setTimeout(() => {
          setChatbotState('done');
          setTypeIndex(0);
        }, 100);
      }
    }
  }, [chatbot.state, msgChain, setChatbotState, typeIndex]);

  // handling the waiting for "sending" a message and "loading" a response
  useEffect(() => {
    const lastMsg = msgChain[msgChain.length - 1];

    // wait some time before chatbot sends message
    const messageTimeout = setTimeout(() => {
      if (lastMsg.from === 'user') addResponse();
    }, 900);

    // wait some time before the message begins to load
    const loadingTimeout = setTimeout(
      () => {
        if (waitingForResponse) setChatbotState('typing');
        setWaitingForResponse(false);
      },
      1000 + Math.random() * 3000,
    );

    return () => {
      clearTimeout(messageTimeout);
      clearTimeout(loadingTimeout);
    };
  }, [waitingForResponse, msgChain, addResponse, setChatbotState]);

  // just automatically scroll to the bottom as text / messages update
  useEffect(() => {
    if (chatRef && chatRef.current) chatRef.current.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' });
  }, [msgChain, chatbot.state, typeIndex]);

  function getFormattedMessageList(msgText: string) {
    return msgText.split('\n').map((m) => {
      if (m[0] === '(')
        return (
          <p>
            <small>{m}</small>
          </p>
        );
      else if (m[0] == '"') return <p className="italic">{m}</p>;
      else return <p className="">{m}</p>;
    });
  }

  return (
    <DesktopIcon
      windowTopPercent={30}
      windowLeftPercent={75}
      windowWidth="25rem"
      windowHeight="40rem"
      icon={birthdai}
      name="birthdAI.exe"
      className={className}
      moveToTop={moveToTop}
    >
      <div className="relative flex flex-row w-full h-48 gap-4 p-4 bg-teal-100 shrink-0 bubble">
        <img src={msgHeader} className="absolute left-0 scale-150 top-4 opacity-70 brightness-120" alt="" />
        <div className="h-full p-2 shadow-lg z-2 window aspect-square rounded-2xl shadow-medium/50">
          <img src={birthdai} className="bubble rounded-xl" alt="" />
        </div>
        <div className="flex flex-col justify-center gap-3 pr-8 z-2 text-dark">
          <div className="flex flex-col">
            <span className="-mb-1 text-3xl">birthdAI</span>
            {/* TODO: add little online indicator thing for the funsies */}
            <span className="text-sm text-dark/50">(available)</span>
          </div>
          <hr />
          <span className="relative leading-tight text-md">
            all text was written with{' '}
            <a
              onMouseEnter={() => setShowLLMDisclaimer(true)}
              onMouseLeave={() => setShowLLMDisclaimer(false)}
              className="underline"
              href="#"
            >
              a LLM
            </a>
            <div
              className={`absolute top-6/5 -left-2 text-nowrap flex items-center justify-center w-fit p-3 text-sm bubble rounded-[1.25rem] transition-opacity ${showLLMDisclaimer ? 'opacity-100' : 'opacity-0'}`}
            >
              a&nbsp;<strong>L</strong>ot of&nbsp;<strong>L</strong>ove for&nbsp;<strong>M</strong>y girlfriend : )
            </div>
          </span>
        </div>
      </div>
      <motion.div
        variants={{ initial: {}, animate: { transition: { delayChildren: stagger(0.1) } } }}
        initial="initial"
        animate="animate"
        ref={chatRef}
        className="relative z-0 flex flex-col w-full overflow-y-scroll grow"
      >
        {msgChain.map(({ from, msg }, i) => (
          <motion.div
            key={'message-' + i}
            initial={{ opacity: 0, translateY: '2rem' }}
            animate={{ opacity: 1, translateY: 0 }}
            onAnimationComplete={() => {
              if (from === 'user') setWaitingForResponse(true);
            }}
            className={`min-h-32 shrink-0 flex flex-row gap-4 p-6 bg-linear-0
              ${
                {
                  birthdai: 'to-[#c2fcf5] from-[#ace6e0]',
                  user: 'to-cyan-100 from-[#c0e1de]',
                  jerry: 'from-amber-200 to-yellow-100 text-amber-950',
                }[from]
              }`}
          >
            <div className="flex items-center justify-center w-16 h-16 shadow-xl window rounded-xl overflow-clip shrink-0">
              <img
                src={{ birthdai: birthdai, jerry: jerry, user: ccIcon }[from]}
                className={`rounded-xl w-full h-full shrink-0 object-contain ${from === 'jerry' ? 'p-1.5 pr-0 bg-linear-to-b from-40% to-70% to-orange-300 from-amber-200 inset-shadow-[0px_-2px_6px_lightyellow]/50' : 'bubble'}`}
                alt=""
              />
            </div>
            <span className="relative flex flex-col gap-2 leading-tight whitespace-pre-line h-fit wrap-anywhere">
              {/* TODO: please move the calculation of the msg.split list to a separate function */}
              {/* basically, it's just doing what the original typeIndex increment is doing, except splitting the msg by separate phrases */}
              {/* TODO: also   start to be careful with what you're committing. i will just send an ngrok link for her birthday, and keep the deployed version more impersonal */}

              {i === msgChain.length - 1 && from !== 'user'
                ? {
                    loading: '...',
                    typing: getFormattedMessageList(msg.slice(0, typeIndex)),
                    done: getFormattedMessageList(msg),
                  }[chatbot.state]
                : from === 'user'
                  ? msg
                  : getFormattedMessageList(msg)}
              {/* TODO: make text small if it's surrounded by parentheses or quotes? would work for my purposes */}
            </span>
          </motion.div>
        ))}
      </motion.div>
      <div className="bottom-0 z-1 text-dark gap-2 flex flex-row w-full p-3 shadow-[0px_-3px_8px_var(--dark)]/25 bg-cyan-100">
        <div className="relative w-full">
          <textarea
            wrap="soft"
            value={user.currMsg}
            onChange={(e) => {
              updateMessage(e.target.value);
            }}
            onScroll={(e) => {
              if (msgTextRef && msgTextRef.current) msgTextRef.current.scroll({ top: e.currentTarget.scrollTop });
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) e.preventDefault();
            }}
            placeholder="type a message here!"
            className="leading-tight w-full h-full min-h-16 max-h-32 p-2 resize-y wrap-break-word bg-[#efffff] inset-shadow-[0px_2px_4px_var(--dark)]/25 rounded-xl"
            style={{ WebkitTextFillColor: 'transparent' }}
          ></textarea>
          <AnimatePresence>
            {!user.messageSent && (
              <motion.span
                ref={msgTextRef}
                className="absolute top-0 left-0 w-full h-full p-2 overflow-x-hidden leading-tight whitespace-pre-line pointer-events-none rounded-xl wrap-break-word"
                exit={{ translateY: '-3rem', opacity: 0, filter: 'blur(8px)', transition: { duration: 0.4 } }}
              >
                {user.currMsg}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
        <Button onClick={sendMessage} disabled={chatbot.state !== 'done'} className="w-20 h-full">
          <img src={send} className="w-3/5" />
        </Button>
      </div>
    </DesktopIcon>
  );
}
