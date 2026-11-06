import { useCallback, useReducer } from 'react';

import type { position } from './useMousePosition';

type ChatUser = 'user' | 'birthdai' | 'jerry';

interface ChatMessage {
  from: ChatUser;
  msg: string;
}

interface Action {
  type: 'UPDATE_MESSAGE' | 'SEND_MESSAGE' | 'ADD_RESPONSE' | 'SET_TYPING' | 'SET_BOTSTATE' | 'ADD_INFO';
}

export interface SiteInfo {
  song: {
    title: string;
    artist: string;
  };
  mousePosition: position;
}

interface ChatState {
  msgChain: ChatMessage[];
  chatbot: {
    state: 'loading' | 'typing' | 'done';
  };
  user: {
    isTyping: boolean;
    messageSent: boolean;
    currMsg: string;
  };
  siteInfo: SiteInfo;
}

interface UpdateMessageAction extends Action {
  msg: string;
}

interface SetTypingAction extends Action {
  isTyping: boolean;
}

interface SetChatbotStateAction extends Action {
  chatbotState: 'loading' | 'typing' | 'done';
}

interface AddInfoAction extends Action {
  info: Partial<SiteInfo>;
}

function chatReducer(state: ChatState, action: Action) {
  const { song, mousePosition } = state.siteInfo;
  const BIRTHDAY = new Date(2026, 10, 16, 0, 0, 0);
  const currDate = new Date();

  const responseMap = {
    'hello,whats up,hey,hallo,hai,birthdai,birthday': [
      "Hi! I'm BirthdAI, a chatbot created by Ameya integrated into your bdayOS. I'm here to help with whatever questions you may have about the system!",
      'Hey!',
      'Meow.',
      currDate < BIRTHDAY
        ? `Your birthday's in ${Math.round((BIRTHDAY.getTime() - currDate.getTime()) / (1000 * 60 * 60 * 24))} days, so exciting!`
        : 'Happy birthday!',
    ],
    'music,player,song,songs,maneskin,toby fox,dove cameron': [
      "Music brings such joy to my mechanical heart! Electronic signals are the closest thing I have to a pulse, LOL! I hope you enjoy the songs I've curated for you : ]. \nBy the way, click on the song thumbnail in the top left to show the entire playlist. I hope you enjoy!",
      "This song's pretty good, isn't it?",
      `I love ${song.title ? song.title : 'this song'} by ${song.artist ? song.artist.split(' - Topic')[0] : "this artist! Haha! I'm so in tune with things"}!`,
      `I do like myself a bit of ${song.artist ? song.artist : 'music'} now and then!`,
      `Do you listen to ${song.title ? song.title : 'songs like this one'} often? It's one of my favourites! You strike me as the type of person to listen to ${song.title ? song.title : 'this song'}...`,
      '"there are songs in between... songs in between... 🥚"',
    ],
    'testing,test': ['testing testing 123 yeah see if YOU like it huh punk.'],
    'squeak,rat,rats,mouse,mice,jerry,grerry,cheese': [
      'squeak squeak',
      'did some1 ask for. jerry.',
      "my password is `ILoveMyCh33se12!`. don't tell grerry he's already using my netflix",
      "my background is made of cheese btw. bet you're jelly",
      `your mouse is ${mousePosition.y} pixels from the top of the screen and ${mousePosition.x} pixels from the left . that's right. i know mice well. 🧀.`,
      "iufwehdjndwkfffioweiormekgnwogiEkfldsMdgkewovdiklfm e;rlg,e;g sorry that was grerry . i'll be more careful next time .",
      "do u ever thing about what it's like to be a rat ? you walk on your own two feet blind to the life that exists between your insulation and inside your crown moulding . you call us pests but make us your pets . arbitrary lines delineated between friend and foe and food . yes the advemt for cheese is silly. funny even . but it's emblematic of something deeper . a pursuit . not too dissimilar from your own . there's a reason we call money cheddar . and that's why we share a home . \n i asked ratGPT to generate that for me was it any good",
    ],
    '+,-,/,*,=,^': [
      '14. Final answer.',
      '4.0723426e93. Final answer.',
      '1. Final answer.',
      "Dude I dunno I can't even do math.",
      'Uhhhhhhhhhhhhhhhhhhhhh ummmmmmmmmmmmmmmmmmmmmm... uhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhhh... next question',
    ],
  };

  switch (action.type) {
    case 'UPDATE_MESSAGE': {
      const { msg } = action as UpdateMessageAction;

      const newState: ChatState = { ...state, user: { ...state.user, currMsg: msg } };

      return newState;
    }
    case 'SEND_MESSAGE': {
      const { currMsg } = state.user;

      if (currMsg.trim().length === 0) return state;

      const newState: ChatState = {
        ...state,
        chatbot: { state: 'loading' },
        user: { ...state.user, messageSent: true, currMsg: '' },
        msgChain: [...state.msgChain, { from: 'user', msg: currMsg }],
      };

      return newState;
    }
    case 'ADD_RESPONSE': {
      const { msgChain } = state;

      const lastMsg = msgChain[msgChain.length - 1];
      const splitMsg = lastMsg.msg.replace(/[.,#!?$%^&*;:{}_`~()]/g, '').split(' '); // remove puncutation

      const defaultResponses: ChatMessage[] = [
        { from: 'birthdai', msg: 'Haha..  yea.....' },
        { from: 'birthdai', msg: "I don't know how to respond to that." },
        {
          from: 'birthdai',
          msg: 'Have you seen a mouse scurrying around here anywhere? Sorry, what did you say?',
        },
        { from: 'jerry', msg: 'hi this is jery the cake thing left its computer open so i can type now' },
      ];
      let response = defaultResponses[Math.floor(Math.random() * defaultResponses.length)];

      for (const [keyPhrase, respOptions] of Object.entries(responseMap)) {
        const keywords = keyPhrase.split(',');
        if (keywords.some((kw) => splitMsg.includes(kw))) {
          // check if message matches any notable keywords
          response = {
            from: keywords.includes('jerry') ? 'jerry' : 'birthdai',
            msg: respOptions[Math.floor(Math.random() * respOptions.length)],
          };
        }
      }

      const newState: ChatState = {
        ...state,
        user: { ...state.user, messageSent: false },
        msgChain: [...state.msgChain, response],
      };

      return newState;
    }
    case 'SET_TYPING': {
      const { isTyping } = action as SetTypingAction;

      const newState: ChatState = { ...state, user: { ...state.user, isTyping } };

      return newState;
    }
    case 'SET_BOTSTATE': {
      const { chatbotState } = action as SetChatbotStateAction;

      const newState: ChatState = { ...state, chatbot: { state: chatbotState } };

      return newState;
    }
    case 'ADD_INFO': {
      const { info } = action as AddInfoAction;

      const newState: ChatState = { ...state, siteInfo: { ...state.siteInfo, ...info } };

      return newState;
    }
  }
}

export function useChatbot() {
  const [chatbotState, dispatch] = useReducer(chatReducer, {
    msgChain: [
      {
        from: 'birthdai',
        msg: "I'm BirthdAI, and I'm your virtual assistant for your bdayOS system! I'm here to help with any questions you might have about the system, or just in general! \n(and maybe reveal some secrets along the way...)",
      },
    ],
    chatbot: {
      state: 'typing',
    },
    user: {
      isTyping: false,
      messageSent: false,
      currMsg: '',
    },
    siteInfo: {
      song: {
        title: '',
        artist: '',
      },
      mousePosition: { x: 0, y: 0 },
    },
  });

  const updateMessage = useCallback(
    (msg: string) => dispatch({ type: 'UPDATE_MESSAGE', msg } as UpdateMessageAction),
    [],
  );
  const sendMessage = useCallback(() => dispatch({ type: 'SEND_MESSAGE' }), []);
  const addResponse = useCallback(() => dispatch({ type: 'ADD_RESPONSE' }), []);
  const setTyping = useCallback(
    (isTyping: boolean) => dispatch({ type: 'SET_TYPING', isTyping } as SetTypingAction),
    [],
  );
  const setChatbotState = useCallback(
    (chatbotState: 'loading' | 'typing' | 'done') =>
      dispatch({ type: 'SET_BOTSTATE', chatbotState } as SetChatbotStateAction),
    [],
  );

  const addInfo = useCallback((info: Partial<SiteInfo>) => dispatch({ type: 'ADD_INFO', info } as AddInfoAction), []);

  return {
    updateMessage,
    sendMessage,
    addResponse,
    setTyping,
    setChatbotState,
    addInfo,
    chatbotState: {
      msgChain: chatbotState.msgChain,
      user: chatbotState.user,
      chatbot: chatbotState.chatbot,
    },
  };
}
// user types a message. would it be cool to have a user typing indicator as well? i think so : )
// user sends a message, turn off their ability to send
// wait some time, add the bot's message to the chain, default w/ loading animation
//    instead, if loading is true i can add a temporary loading / typing indicator? and then remove afterwards yeahhh
// after some time, begin typing in the chatbots message. this happens "token" by "token". can i do this with flex?
//    actually, i feel like i wanna do this character by character. so i can do some funky stuff with pauses and formatting
// when this is done, let the user type again

// i don't want to refresh the Entire msgChain when the chatbot is typing out its message...
// i store a temporary message variable to hold the message, and only when it's done do i then replace it in the msgChain
// i hope maintaining the same key across both of those elements suffices for not making the transition harsh?
