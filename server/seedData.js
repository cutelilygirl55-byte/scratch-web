// Pre-built playable Scratch 3.0 starter & featured projects, studios, profiles, and Scratch News
// Persisted into Firestore on first startup so every catalog record is a live, remixable database entity.

function makeThumbSvg({ bg1, bg2, accent, badge, title, subtitle, emojiSvg }) {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="480" height="360" viewBox="0 0 480 360">
    <defs>
      <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${bg1}"/>
        <stop offset="100%" stop-color="${bg2}"/>
      </linearGradient>
    </defs>
    <rect width="480" height="360" fill="url(#g)"/>
    <circle cx="410" cy="70" r="95" fill="${accent}" opacity="0.22"/>
    <circle cx="75" cy="295" r="110" fill="#ffffff" opacity="0.12"/>
    <rect x="26" y="24" rx="14" ry="14" width="132" height="32" fill="rgba(0,0,0,0.28)"/>
    <text x="92" y="45" text-anchor="middle" fill="#ffffff" font-family="Nunito, sans-serif" font-weight="800" font-size="14">${badge}</text>
    ${emojiSvg}
    <rect x="24" y="256" rx="16" ry="16" width="432" height="80" fill="rgba(15, 23, 42, 0.55)"/>
    <text x="44" y="292" fill="#ffffff" font-family="Nunito, sans-serif" font-weight="900" font-size="25">${title}</text>
    <text x="44" y="320" fill="rgba(255,255,255,0.88)" font-family="Nunito, sans-serif" font-weight="700" font-size="15">${subtitle}</text>
  </svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

const STAGE_WHITE = {
  assetId: 'cd21514d0531fdffb22204e0ec5ed84a',
  name: 'backdrop1',
  md5ext: 'cd21514d0531fdffb22204e0ec5ed84a.svg',
  dataFormat: 'svg',
  rotationCenterX: 240,
  rotationCenterY: 180
};

const BACKDROP_BLUE_SKY = {
  assetId: 'e7c147730f19d284bcd7b3f00af19bb6',
  name: 'Blue Sky',
  md5ext: 'e7c147730f19d284bcd7b3f00af19bb6.svg',
  dataFormat: 'svg',
  rotationCenterX: 240,
  rotationCenterY: 180
};

const BACKDROP_BASKETBALL = {
  assetId: 'ae21eac3d1814aee1d37ae82ea287816',
  name: 'Basketball 1',
  md5ext: 'ae21eac3d1814aee1d37ae82ea287816.svg',
  dataFormat: 'svg',
  rotationCenterX: 240,
  rotationCenterY: 180
};

const BACKDROP_ARCTIC = {
  assetId: '67e0db3305b3c8bac3a363b1c428892e',
  name: 'Arctic',
  md5ext: '67e0db3305b3c8bac3a363b1c428892e.png',
  bitmapResolution: 2,
  dataFormat: 'png',
  rotationCenterX: 480,
  rotationCenterY: 360
};

const BACKDROP_BOARDWALK = {
  assetId: 'de0e54cd11551566f044e7e6bc588b2c',
  name: 'Boardwalk',
  md5ext: 'de0e54cd11551566f044e7e6bc588b2c.png',
  bitmapResolution: 2,
  dataFormat: 'png',
  rotationCenterX: 480,
  rotationCenterY: 360
};

const BACKDROP_CANYON = {
  assetId: 'c7c0b27b959193a0b570a9639cfe8158',
  name: 'Canyon',
  md5ext: 'c7c0b27b959193a0b570a9639cfe8158.png',
  bitmapResolution: 2,
  dataFormat: 'png',
  rotationCenterX: 480,
  rotationCenterY: 360
};

const SOUND_POP = {
  assetId: '83a9787d4cb6f3b7632b4ddfebf74367',
  name: 'pop',
  dataFormat: 'wav',
  format: '',
  rate: 11025,
  sampleCount: 258,
  md5ext: '83a9787d4cb6f3b7632b4ddfebf74367.wav'
};

const SOUND_MEOW = {
  assetId: '83c36d806dc92327b9e7049a565c6bff',
  name: 'Meow',
  dataFormat: 'wav',
  format: '',
  rate: 22050,
  sampleCount: 18688,
  md5ext: '83c36d806dc92327b9e7049a565c6bff.wav'
};

const CAT_COSTUMES = [
  {
    assetId: 'bcf454acf82e4504149f7ffe07081dbc',
    name: 'costume1',
    bitmapResolution: 1,
    md5ext: 'bcf454acf82e4504149f7ffe07081dbc.svg',
    dataFormat: 'svg',
    rotationCenterX: 48,
    rotationCenterY: 50
  },
  {
    assetId: '0fb9be3e8397c983338cb71dc84d0b25',
    name: 'costume2',
    bitmapResolution: 1,
    md5ext: '0fb9be3e8397c983338cb71dc84d0b25.svg',
    dataFormat: 'svg',
    rotationCenterX: 46,
    rotationCenterY: 53
  }
];

function buildCatRunnerJson() {
  return JSON.stringify({
    targets: [
      {
        isStage: true,
        name: 'Stage',
        variables: { var_score: ['Score', 0] },
        lists: {},
        broadcasts: {},
        blocks: {},
        comments: {},
        currentCostume: 0,
        costumes: [BACKDROP_BLUE_SKY],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 0
      },
      {
        isStage: false,
        name: 'Scratch Cat',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {
          b_flag: {
            opcode: 'event_whenflagclicked',
            next: 'b_goto',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 50,
            y: 50
          },
          b_goto: {
            opcode: 'motion_gotoxy',
            next: 'b_say',
            parent: 'b_flag',
            inputs: { X: [1, [4, '-120']], Y: [1, [4, '-75']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_say: {
            opcode: 'looks_sayforsecs',
            next: 'b_forever',
            parent: 'b_goto',
            inputs: {
              MESSAGE: [1, [10, 'Use Arrow Keys or Click Me!']],
              SECS: [1, [4, '2']]
            },
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_forever: {
            opcode: 'control_forever',
            next: null,
            parent: 'b_say',
            inputs: { SUBSTACK: [2, 'b_move'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_move: {
            opcode: 'motion_movesteps',
            next: 'b_next',
            parent: 'b_forever',
            inputs: { STEPS: [1, [4, '6']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_next: {
            opcode: 'looks_nextcostume',
            next: 'b_bounce',
            parent: 'b_move',
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_bounce: {
            opcode: 'motion_ifonedgebounce',
            next: 'b_wait',
            parent: 'b_next',
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_wait: {
            opcode: 'control_wait',
            next: null,
            parent: 'b_bounce',
            inputs: { DURATION: [1, [5, '0.08']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_click: {
            opcode: 'event_whenthisspriteclicked',
            next: 'b_score',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 340,
            y: 50
          },
          b_score: {
            opcode: 'data_changevariableby',
            next: 'b_sound',
            parent: 'b_click',
            inputs: { VALUE: [1, [4, '1']] },
            fields: { VARIABLE: ['Score', 'var_score'] },
            shadow: false,
            topLevel: false
          },
          b_sound: {
            opcode: 'sound_play',
            next: 'b_color',
            parent: 'b_score',
            inputs: { SOUND_MENU: [1, 'b_snd_menu'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_snd_menu: {
            opcode: 'sound_sounds_menu',
            next: null,
            parent: 'b_sound',
            inputs: {},
            fields: { SOUND_MENU: ['Meow', null] },
            shadow: true,
            topLevel: false
          },
          b_color: {
            opcode: 'looks_changeeffectby',
            next: null,
            parent: 'b_sound',
            inputs: { CHANGE: [1, [4, '25']] },
            fields: { EFFECT: ['COLOR', null] },
            shadow: false,
            topLevel: false
          },
          b_up: {
            opcode: 'event_whenkeypressed',
            next: 'b_chy',
            parent: null,
            inputs: {},
            fields: { KEY_OPTION: ['space', null] },
            shadow: false,
            topLevel: true,
            x: 340,
            y: 240
          },
          b_chy: {
            opcode: 'motion_changeyby',
            next: 'b_wait2',
            parent: 'b_up',
            inputs: { DY: [1, [4, '60']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_wait2: {
            opcode: 'control_wait',
            next: 'b_chy2',
            parent: 'b_chy',
            inputs: { DURATION: [1, [5, '0.25']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          b_chy2: {
            opcode: 'motion_changeyby',
            next: null,
            parent: 'b_wait2',
            inputs: { DY: [1, [4, '-60']] },
            fields: {},
            shadow: false,
            topLevel: false
          }
        },
        comments: {},
        currentCostume: 0,
        costumes: CAT_COSTUMES,
        sounds: [SOUND_MEOW],
        volume: 100,
        layerOrder: 1,
        visible: true,
        x: -120,
        y: -75,
        size: 100,
        direction: 90,
        draggable: false,
        rotationStyle: 'left-right'
      }
    ],
    monitors: [
      {
        id: 'var_score',
        mode: 'default',
        opcode: 'data_variable',
        params: { VARIABLE: 'Score' },
        spriteName: null,
        value: 0,
        width: 0,
        height: 0,
        x: 10,
        y: 10,
        visible: true
      }
    ],
    extensions: [],
    meta: { semver: '3.0.0', vm: '0.2.0', agent: 'Scratch 3.0' }
  });
}

function buildPongBounceJson() {
  return JSON.stringify({
    targets: [
      {
        isStage: true,
        name: 'Stage',
        variables: { var_bounces: ['Bounces', 0] },
        lists: {},
        broadcasts: {},
        blocks: {},
        comments: {},
        currentCostume: 0,
        costumes: [BACKDROP_BASKETBALL],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 0
      },
      {
        isStage: false,
        name: 'Basketball',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {
          p_flag: {
            opcode: 'event_whenflagclicked',
            next: 'p_dir',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 60,
            y: 60
          },
          p_dir: {
            opcode: 'motion_pointindirection',
            next: 'p_loop',
            parent: 'p_flag',
            inputs: { DIRECTION: [1, [8, '45']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          p_loop: {
            opcode: 'control_forever',
            next: null,
            parent: 'p_dir',
            inputs: { SUBSTACK: [2, 'p_step'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          p_step: {
            opcode: 'motion_movesteps',
            next: 'p_edge',
            parent: 'p_loop',
            inputs: { STEPS: [1, [4, '11']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          p_edge: {
            opcode: 'motion_ifonedgebounce',
            next: null,
            parent: 'p_step',
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: false
          },
          p_click: {
            opcode: 'event_whenthisspriteclicked',
            next: 'p_turn',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 340,
            y: 60
          },
          p_turn: {
            opcode: 'motion_turnright',
            next: 'p_inc',
            parent: 'p_click',
            inputs: { DEGREES: [1, [4, '95']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          p_inc: {
            opcode: 'data_changevariableby',
            next: null,
            parent: 'p_turn',
            inputs: { VALUE: [1, [4, '1']] },
            fields: { VARIABLE: ['Bounces', 'var_bounces'] },
            shadow: false,
            topLevel: false
          }
        },
        comments: {},
        currentCostume: 0,
        costumes: [
          {
            assetId: '6b0b2aaa12d655e96b5b34e92d9fbd4f',
            name: 'basketball',
            bitmapResolution: 1,
            md5ext: '6b0b2aaa12d655e96b5b34e92d9fbd4f.svg',
            dataFormat: 'svg',
            rotationCenterX: 23,
            rotationCenterY: 23
          }
        ],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 1,
        visible: true,
        x: 0,
        y: 20,
        size: 145,
        direction: 45,
        draggable: false,
        rotationStyle: 'all around'
      }
    ],
    monitors: [
      {
        id: 'var_bounces',
        mode: 'default',
        opcode: 'data_variable',
        params: { VARIABLE: 'Bounces' },
        spriteName: null,
        value: 0,
        width: 0,
        height: 0,
        x: 12,
        y: 12,
        visible: true
      }
    ],
    extensions: [],
    meta: { semver: '3.0.0', vm: '0.2.0', agent: 'Scratch 3.0' }
  });
}

function buildBalloonPopJson() {
  return JSON.stringify({
    targets: [
      {
        isStage: true,
        name: 'Stage',
        variables: { var_pops: ['Popped', 0] },
        lists: {},
        broadcasts: {},
        blocks: {},
        comments: {},
        currentCostume: 0,
        costumes: [BACKDROP_BOARDWALK],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 0
      },
      {
        isStage: false,
        name: 'Balloon1',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {
          bl_flag: {
            opcode: 'event_whenflagclicked',
            next: 'bl_loop',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 60,
            y: 60
          },
          bl_loop: {
            opcode: 'control_forever',
            next: null,
            parent: 'bl_flag',
            inputs: { SUBSTACK: [2, 'bl_glide'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          bl_glide: {
            opcode: 'motion_glideto',
            next: 'bl_col',
            parent: 'bl_loop',
            inputs: { SECS: [1, [4, '1.1']], TO: [1, 'bl_to_menu'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          bl_to_menu: {
            opcode: 'motion_glideto_menu',
            next: null,
            parent: 'bl_glide',
            inputs: {},
            fields: { TO: ['_random_', null] },
            shadow: true,
            topLevel: false
          },
          bl_col: {
            opcode: 'looks_changeeffectby',
            next: null,
            parent: 'bl_glide',
            inputs: { CHANGE: [1, [4, '20']] },
            fields: { EFFECT: ['COLOR', null] },
            shadow: false,
            topLevel: false
          },
          bl_click: {
            opcode: 'event_whenthisspriteclicked',
            next: 'bl_pop',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 340,
            y: 60
          },
          bl_pop: {
            opcode: 'sound_play',
            next: 'bl_inc',
            parent: 'bl_click',
            inputs: { SOUND_MENU: [1, 'bl_snd'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          bl_snd: {
            opcode: 'sound_sounds_menu',
            next: null,
            parent: 'bl_pop',
            inputs: {},
            fields: { SOUND_MENU: ['pop', null] },
            shadow: true,
            topLevel: false
          },
          bl_inc: {
            opcode: 'data_changevariableby',
            next: 'bl_go',
            parent: 'bl_pop',
            inputs: { VALUE: [1, [4, '1']] },
            fields: { VARIABLE: ['Popped', 'var_pops'] },
            shadow: false,
            topLevel: false
          },
          bl_go: {
            opcode: 'motion_goto',
            next: null,
            parent: 'bl_inc',
            inputs: { TO: [1, 'bl_goto_rand'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          bl_goto_rand: {
            opcode: 'motion_goto_menu',
            next: null,
            parent: 'bl_go',
            inputs: {},
            fields: { TO: ['_random_', null] },
            shadow: true,
            topLevel: false
          }
        },
        comments: {},
        currentCostume: 0,
        costumes: [
          {
            assetId: 'd7974f9e15000c16222f94ee32d8227a',
            name: 'balloon1-a',
            bitmapResolution: 1,
            md5ext: 'd7974f9e15000c16222f94ee32d8227a.svg',
            dataFormat: 'svg',
            rotationCenterX: 32,
            rotationCenterY: 94
          }
        ],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 1,
        visible: true,
        x: 15,
        y: 0,
        size: 115,
        direction: 90,
        draggable: false,
        rotationStyle: 'all around'
      }
    ],
    monitors: [
      {
        id: 'var_pops',
        mode: 'default',
        opcode: 'data_variable',
        params: { VARIABLE: 'Popped' },
        spriteName: null,
        value: 0,
        width: 0,
        height: 0,
        x: 12,
        y: 12,
        visible: true
      }
    ],
    extensions: [],
    meta: { semver: '3.0.0', vm: '0.2.0', agent: 'Scratch 3.0' }
  });
}

function buildKaleidoscopePenJson() {
  return JSON.stringify({
    targets: [
      {
        isStage: true,
        name: 'Stage',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {},
        comments: {},
        currentCostume: 0,
        costumes: [STAGE_WHITE],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 0
      },
      {
        isStage: false,
        name: 'Ball',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {
          k_flag: {
            opcode: 'event_whenflagclicked',
            next: 'k_clear',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 60,
            y: 60
          },
          k_clear: {
            opcode: 'pen_clear',
            next: 'k_home',
            parent: 'k_flag',
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: false
          },
          k_home: {
            opcode: 'motion_gotoxy',
            next: 'k_size',
            parent: 'k_clear',
            inputs: { X: [1, [4, '0']], Y: [1, [4, '0']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          k_size: {
            opcode: 'pen_setPenSizeTo',
            next: 'k_down',
            parent: 'k_home',
            inputs: { SIZE: [1, [4, '4']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          k_down: {
            opcode: 'pen_penDown',
            next: 'k_loop',
            parent: 'k_size',
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: false
          },
          k_loop: {
            opcode: 'control_repeat',
            next: 'k_up',
            parent: 'k_down',
            inputs: { TIMES: [1, [6, '120']], SUBSTACK: [2, 'k_move'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          k_move: {
            opcode: 'motion_movesteps',
            next: 'k_turn',
            parent: 'k_loop',
            inputs: { STEPS: [1, [4, '115']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          k_turn: {
            opcode: 'motion_turnright',
            next: 'k_col',
            parent: 'k_move',
            inputs: { DEGREES: [1, [4, '123']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          k_col: {
            opcode: 'pen_changePenColorParamBy',
            next: null,
            parent: 'k_turn',
            inputs: { COLOR_PARAM: [1, 'k_param'], VALUE: [1, [4, '3']] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          k_param: {
            opcode: 'pen_menu_colorParam',
            next: null,
            parent: 'k_col',
            inputs: {},
            fields: { colorParam: ['color', null] },
            shadow: true,
            topLevel: false
          },
          k_up: {
            opcode: 'pen_penUp',
            next: null,
            parent: 'k_loop',
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: false
          }
        },
        comments: {},
        currentCostume: 0,
        costumes: [
          {
            assetId: '3c6241985b581284ec191f9d1deffde8',
            name: 'ball-a',
            bitmapResolution: 1,
            md5ext: '3c6241985b581284ec191f9d1deffde8.svg',
            dataFormat: 'svg',
            rotationCenterX: 22,
            rotationCenterY: 22
          }
        ],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 1,
        visible: true,
        x: 0,
        y: 0,
        size: 60,
        direction: 90,
        draggable: false,
        rotationStyle: 'all around'
      }
    ],
    monitors: [],
    extensions: ['pen'],
    meta: { semver: '3.0.0', vm: '0.2.0', agent: 'Scratch 3.0' }
  });
}

function buildArcticStoryJson() {
  return JSON.stringify({
    targets: [
      {
        isStage: true,
        name: 'Stage',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {},
        comments: {},
        currentCostume: 0,
        costumes: [BACKDROP_ARCTIC],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 0
      },
      {
        isStage: false,
        name: 'Abby',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {
          s_flag: {
            opcode: 'event_whenflagclicked',
            next: 's_say1',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 60,
            y: 60
          },
          s_say1: {
            opcode: 'looks_sayforsecs',
            next: 's_say2',
            parent: 's_flag',
            inputs: {
              MESSAGE: [1, [10, 'Welcome to the Arctic Expedition!']],
              SECS: [1, [4, '2.5']]
            },
            fields: {},
            shadow: false,
            topLevel: false
          },
          s_say2: {
            opcode: 'looks_sayforsecs',
            next: null,
            parent: 's_say1',
            inputs: {
              MESSAGE: [1, [10, 'Click See Inside or Remix to write the next chapter!']],
              SECS: [1, [4, '3']]
            },
            fields: {},
            shadow: false,
            topLevel: false
          }
        },
        comments: {},
        currentCostume: 0,
        costumes: [
          {
            assetId: '809d9b47347a6af2860e7a3a35bce057',
            name: 'abby-a',
            bitmapResolution: 1,
            md5ext: '809d9b47347a6af2860e7a3a35bce057.svg',
            dataFormat: 'svg',
            rotationCenterX: 31,
            rotationCenterY: 100
          }
        ],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 1,
        visible: true,
        x: -90,
        y: -45,
        size: 95,
        direction: 90,
        draggable: false,
        rotationStyle: 'left-right'
      }
    ],
    monitors: [],
    extensions: [],
    meta: { semver: '3.0.0', vm: '0.2.0', agent: 'Scratch 3.0' }
  });
}

function buildCanyonBatFlyerJson() {
  return JSON.stringify({
    targets: [
      {
        isStage: true,
        name: 'Stage',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {},
        comments: {},
        currentCostume: 0,
        costumes: [BACKDROP_CANYON],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 0
      },
      {
        isStage: false,
        name: 'Bat',
        variables: {},
        lists: {},
        broadcasts: {},
        blocks: {
          f_flag: {
            opcode: 'event_whenflagclicked',
            next: 'f_loop',
            parent: null,
            inputs: {},
            fields: {},
            shadow: false,
            topLevel: true,
            x: 60,
            y: 60
          },
          f_loop: {
            opcode: 'control_forever',
            next: null,
            parent: 'f_flag',
            inputs: { SUBSTACK: [2, 'f_point'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          f_point: {
            opcode: 'motion_pointtowards',
            next: 'f_move',
            parent: 'f_loop',
            inputs: { TOWARDS: [1, 'f_mouse'] },
            fields: {},
            shadow: false,
            topLevel: false
          },
          f_mouse: {
            opcode: 'motion_pointtowards_menu',
            next: null,
            parent: 'f_point',
            inputs: {},
            fields: { TOWARDS: ['_mouse_', null] },
            shadow: true,
            topLevel: false
          },
          f_move: {
            opcode: 'motion_movesteps',
            next: null,
            parent: 'f_point',
            inputs: { STEPS: [1, [4, '5']] },
            fields: {},
            shadow: false,
            topLevel: false
          }
        },
        comments: {},
        currentCostume: 0,
        costumes: [
          {
            assetId: '4e4ced87ed37ee66c758bba077e0eae6',
            name: 'bat-a',
            bitmapResolution: 1,
            md5ext: '4e4ced87ed37ee66c758bba077e0eae6.svg',
            dataFormat: 'svg',
            rotationCenterX: 80,
            rotationCenterY: 60
          }
        ],
        sounds: [SOUND_POP],
        volume: 100,
        layerOrder: 1,
        visible: true,
        x: 0,
        y: 30,
        size: 90,
        direction: 90,
        draggable: false,
        rotationStyle: 'left-right'
      }
    ],
    monitors: [],
    extensions: [],
    meta: { semver: '3.0.0', vm: '0.2.0', agent: 'Scratch 3.0' }
  });
}

const SEED_USERS = [
  {
    id: 'scratchteam',
    data: {
      uid: 'scratchteam',
      username: 'ScratchTeam',
      avatarUrl: '/images/emoji/meow.png',
      bio: 'Welcome to Scratch! Imagine, Program, Share stories, games, music, and animations with creators around the world.',
      workingOn: 'Curating community studios, tutorials, and starter projects for Scratchers everywhere!',
      country: 'Cambridge, Massachusetts',
      roleLabel: 'Scratch Team',
      joinedAt: '2026-01-01T00:00:00.000Z',
      updatedAt: '2026-12-20T00:00:00.000Z'
    }
  },
  {
    id: 'griffpatch_inspired',
    data: {
      uid: 'griffpatch_inspired',
      username: 'PixelCrafter',
      avatarUrl: '/images/emoji/cool-cat.png',
      bio: 'Game maker and creative coder! I love arcade physics, Pen art shaders, and helping New Scratchers.',
      workingOn: 'Building fast-paced arcade games and Pen kaleidoscopes!',
      country: 'United Kingdom',
      roleLabel: 'Scratcher',
      joinedAt: '2026-03-14T00:00:00.000Z',
      updatedAt: '2026-12-21T00:00:00.000Z'
    }
  },
  {
    id: 'astro_animator',
    data: {
      uid: 'astro_animator',
      username: 'StarlightAnimator',
      avatarUrl: '/images/emoji/rainbow-cat.png',
      bio: 'Animator, storyteller, and vector artist in the Scratch Paint Editor!',
      workingOn: 'Episode 2 of Arctic Expedition & interactive music loops.',
      country: 'Canada',
      roleLabel: 'Scratcher',
      joinedAt: '2026-05-02T00:00:00.000Z',
      updatedAt: '2026-12-22T00:00:00.000Z'
    }
  }
];

const SEED_PROJECTS = [
  {
    id: 'seeded_cat_dash',
    data: {
      title: 'Scratch Cat Sky Dash!',
      instructions: 'Click the Green Flag! Press SPACE to jump and click Scratch Cat to meow, change colors, and score points!',
      notesAndCredits: 'Built with official Scratch 3.0 sprites and blocks. Click "See Inside" or "Remix" to add obstacles and power-ups!',
      category: 'games',
      isPublic: true,
      isFeatured: true,
      ownerId: 'scratchteam',
      authorName: 'ScratchTeam',
      authorAvatar: '/images/emoji/meow.png',
      thumbnailUrl: makeThumbSvg({
        bg1: '#4D97FF',
        bg2: '#855CD6',
        accent: '#FFAB19',
        badge: 'FEATURED GAME',
        title: 'Scratch Cat Sky Dash!',
        subtitle: 'Press Space to jump & click Scratch Cat to score!',
        emojiSvg: '<circle cx="240" cy="145" r="56" fill="#FFAB19"/><circle cx="222" cy="133" r="8" fill="#1e293b"/><circle cx="258" cy="133" r="8" fill="#1e293b"/><path d="M220 158 Q240 176 260 158" stroke="#1e293b" stroke-width="5" fill="none" stroke-linecap="round"/>'
      }),
      projectJson: buildCatRunnerJson(),
      remixedFromId: '',
      remixedFromTitle: '',
      remixedFromAuthor: '',
      viewsCount: 1420,
      lovesCount: 318,
      favoritesCount: 204,
      remixCount: 47,
      createdAt: '2026-12-10T10:00:00.000Z',
      updatedAt: '2026-12-22T14:00:00.000Z'
    }
  },
  {
    id: 'seeded_balloon_frenzy',
    data: {
      title: 'Boardwalk Balloon Pop Frenzy',
      instructions: 'Click the Green Flag, then click the gliding color-shifting balloon as fast as you can before it darts away!',
      notesAndCredits: 'Starter clicker game from the Scratch Ideas collection. Try changing the glide speed inside the editor!',
      category: 'games',
      isPublic: true,
      isFeatured: true,
      ownerId: 'griffpatch_inspired',
      authorName: 'PixelCrafter',
      authorAvatar: '/images/emoji/cool-cat.png',
      thumbnailUrl: makeThumbSvg({
        bg1: '#FF6680',
        bg2: '#FFAB19',
        accent: '#4CBF56',
        badge: 'ARCADE CLICKER',
        title: 'Boardwalk Balloon Pop',
        subtitle: 'Test your reflexes in this colorful clicker challenge!',
        emojiSvg: '<ellipse cx="240" cy="135" rx="44" ry="56" fill="#ffffff" opacity="0.92"/><line x1="240" y1="191" x2="240" y2="236" stroke="#ffffff" stroke-width="4"/>'
      }),
      projectJson: buildBalloonPopJson(),
      remixedFromId: '',
      remixedFromTitle: '',
      remixedFromAuthor: '',
      viewsCount: 980,
      lovesCount: 245,
      favoritesCount: 163,
      remixCount: 31,
      createdAt: '2026-12-12T12:00:00.000Z',
      updatedAt: '2026-12-22T15:30:00.000Z'
    }
  },
  {
    id: 'seeded_kaleidoscope_pen',
    data: {
      title: 'Rainbow Pen Spirograph Art',
      instructions: 'Click the Green Flag and watch the Scratch Pen Extension draw a 120-point geometric rainbow star mandala live on stage!',
      notesAndCredits: 'Uses the official Scratch 3.0 Pen Extension! Open "See Inside" and tweak the turn degrees (123 -> 91 or 144) for brand-new geometry.',
      category: 'art',
      isPublic: true,
      isFeatured: true,
      ownerId: 'griffpatch_inspired',
      authorName: 'PixelCrafter',
      authorAvatar: '/images/emoji/cool-cat.png',
      thumbnailUrl: makeThumbSvg({
        bg1: '#0FBD8C',
        bg2: '#4D97FF',
        accent: '#FF6680',
        badge: 'PEN EXTENSION',
        title: 'Rainbow Pen Spirograph',
        subtitle: 'Generative vector geometry powered by Scratch Pen blocks',
        emojiSvg: '<polygon points="240,78 262,130 318,134 274,170 288,224 240,194 192,224 206,170 162,134 218,130" fill="none" stroke="#ffffff" stroke-width="6"/>'
      }),
      projectJson: buildKaleidoscopePenJson(),
      remixedFromId: '',
      remixedFromTitle: '',
      remixedFromAuthor: '',
      viewsCount: 1650,
      lovesCount: 412,
      favoritesCount: 289,
      remixCount: 64,
      createdAt: '2026-12-14T09:00:00.000Z',
      updatedAt: '2026-12-22T18:00:00.000Z'
    }
  },
  {
    id: 'seeded_court_bounce',
    data: {
      title: 'Court Trick-Shot Bounce',
      instructions: 'Click the Green Flag to launch the basketball around the court! Click the ball mid-air to spin and rack up Trick Bounces.',
      notesAndCredits: 'Inspired by the official Pong & Physics starter tutorials.',
      category: 'games',
      isPublic: true,
      isFeatured: true,
      ownerId: 'scratchteam',
      authorName: 'ScratchTeam',
      authorAvatar: '/images/emoji/meow.png',
      thumbnailUrl: makeThumbSvg({
        bg1: '#FF8C1A',
        bg2: '#CF63CF',
        accent: '#FFD500',
        badge: 'SPORTS & PHYSICS',
        title: 'Court Trick-Shot Bounce',
        subtitle: 'Click the basketball mid-flight to pull off trick spins!',
        emojiSvg: '<circle cx="240" cy="142" r="52" fill="#FF8C1A" stroke="#ffffff" stroke-width="5"/><line x1="188" y1="142" x2="292" y2="142" stroke="#ffffff" stroke-width="4"/><line x1="240" y1="90" x2="240" y2="194" stroke="#ffffff" stroke-width="4"/>'
      }),
      projectJson: buildPongBounceJson(),
      remixedFromId: '',
      remixedFromTitle: '',
      remixedFromAuthor: '',
      viewsCount: 840,
      lovesCount: 190,
      favoritesCount: 112,
      remixCount: 26,
      createdAt: '2026-12-15T16:00:00.000Z',
      updatedAt: '2026-12-22T19:00:00.000Z'
    }
  },
  {
    id: 'seeded_arctic_story',
    data: {
      title: 'Arctic Expedition: Interactive Story',
      instructions: 'Click the Green Flag to watch Abby introduce the Arctic Expedition! Remix this starter story to add characters and voice acting.',
      notesAndCredits: 'Created for the Storytelling & Animation Studio.',
      category: 'stories',
      isPublic: true,
      isFeatured: true,
      ownerId: 'astro_animator',
      authorName: 'StarlightAnimator',
      authorAvatar: '/images/emoji/rainbow-cat.png',
      thumbnailUrl: makeThumbSvg({
        bg1: '#38BDF8',
        bg2: '#6366F1',
        accent: '#FFFFFF',
        badge: 'INTERACTIVE STORY',
        title: 'Arctic Expedition',
        subtitle: 'Join Abby on an animated polar storytelling adventure',
        emojiSvg: '<rect x="175" y="102" rx="18" ry="18" width="130" height="72" fill="#ffffff"/><text x="240" y="146" text-anchor="middle" fill="#334155" font-family="Nunito, sans-serif" font-weight="900" font-size="22">Hello!</text>'
      }),
      projectJson: buildArcticStoryJson(),
      remixedFromId: '',
      remixedFromTitle: '',
      remixedFromAuthor: '',
      viewsCount: 730,
      lovesCount: 174,
      favoritesCount: 98,
      remixCount: 39,
      createdAt: '2026-12-17T11:20:00.000Z',
      updatedAt: '2026-12-22T20:00:00.000Z'
    }
  },
  {
    id: 'seeded_canyon_flyer',
    data: {
      title: 'Canyon Glider: Follow the Pointer',
      instructions: 'Click the Green Flag and move your mouse cursor (or finger) around the stage to guide the Bat smoothly through Grand Canyon!',
      notesAndCredits: 'Great starter template for mouse-following flying games and tutorials.',
      category: 'animations',
      isPublic: true,
      isFeatured: true,
      ownerId: 'astro_animator',
      authorName: 'StarlightAnimator',
      authorAvatar: '/images/emoji/rainbow-cat.png',
      thumbnailUrl: makeThumbSvg({
        bg1: '#9966FF',
        bg2: '#FF6680',
        accent: '#FFBF00',
        badge: 'MAKE IT FLY',
        title: 'Canyon Glider',
        subtitle: 'Steer across the canyon with smooth mouse-pointer flight!',
        emojiSvg: '<path d="M165 148 Q205 95 240 138 Q275 95 315 148 Q275 165 240 155 Q205 165 165 148 Z" fill="#ffffff"/>'
      }),
      projectJson: buildCanyonBatFlyerJson(),
      remixedFromId: '',
      remixedFromTitle: '',
      remixedFromAuthor: '',
      viewsCount: 1105,
      lovesCount: 268,
      favoritesCount: 151,
      remixCount: 52,
      createdAt: '2026-12-18T14:45:00.000Z',
      updatedAt: '2026-12-22T21:15:00.000Z'
    }
  }
];

const SEED_STUDIOS = [
  {
    id: 'studio_scratch_design',
    data: {
      title: 'Scratch Design Studio: Worlds of Wonder',
      description: 'Welcome to the Scratch Design Studio! Create an interactive world, game, or animation and add your shared project here. Anyone in the community can submit projects!',
      category: 'all',
      thumbnailUrl: SEED_PROJECTS[2].data.thumbnailUrl,
      openToAll: true,
      isFeatured: true,
      ownerId: 'scratchteam',
      hostName: 'ScratchTeam',
      projectIds: ['seeded_cat_dash', 'seeded_kaleidoscope_pen', 'seeded_arctic_story', 'seeded_canyon_flyer'],
      followersCount: 542,
      createdAt: '2026-12-01T00:00:00.000Z',
      updatedAt: '2026-12-22T00:00:00.000Z'
    }
  },
  {
    id: 'studio_arcade_hall',
    data: {
      title: 'Arcade & Action Games Central',
      description: 'Fast-paced Scratch 3.0 clickers, platformers, sports games, and high-score challenges! Open to all Scratchers.',
      category: 'games',
      thumbnailUrl: SEED_PROJECTS[1].data.thumbnailUrl,
      openToAll: true,
      isFeatured: true,
      ownerId: 'griffpatch_inspired',
      hostName: 'PixelCrafter',
      projectIds: ['seeded_cat_dash', 'seeded_balloon_frenzy', 'seeded_court_bounce'],
      followersCount: 389,
      createdAt: '2026-12-05T00:00:00.000Z',
      updatedAt: '2026-12-22T00:00:00.000Z'
    }
  },
  {
    id: 'studio_animations_stories',
    data: {
      title: 'Animations, Pen Art & Stories',
      description: 'Share your vector animations, generative Pen art, and interactive stories with fellow artists and animators!',
      category: 'animations',
      thumbnailUrl: SEED_PROJECTS[4].data.thumbnailUrl,
      openToAll: true,
      isFeatured: true,
      ownerId: 'astro_animator',
      hostName: 'StarlightAnimator',
      projectIds: ['seeded_kaleidoscope_pen', 'seeded_arctic_story', 'seeded_canyon_flyer'],
      followersCount: 276,
      createdAt: '2026-12-08T00:00:00.000Z',
      updatedAt: '2026-12-22T00:00:00.000Z'
    }
  },
  {
    id: 'studio_welcome_committee',
    data: {
      title: 'Welcoming Committee — New Scratchers!',
      description: 'Just created your first Scratch project or remix? Add it to the Welcoming Committee studio and say hello in the comments using _meow_ or _waffle_!',
      category: 'tutorials',
      thumbnailUrl: SEED_PROJECTS[0].data.thumbnailUrl,
      openToAll: true,
      isFeatured: true,
      ownerId: 'scratchteam',
      hostName: 'ScratchTeam',
      projectIds: ['seeded_cat_dash', 'seeded_balloon_frenzy', 'seeded_arctic_story'],
      followersCount: 618,
      createdAt: '2026-12-09T00:00:00.000Z',
      updatedAt: '2026-12-22T00:00:00.000Z'
    }
  }
];

const SEED_COMMENTS = [
  {
    id: 'seed_comment_1',
    data: {
      targetType: 'project',
      targetId: 'seeded_cat_dash',
      parentId: '',
      content: 'Welcome! Try clicking See Inside to remix Scratch Cat or add new sprites! _meow_ _gobo_',
      ownerId: 'scratchteam',
      authorName: 'ScratchTeam',
      authorAvatar: '/images/emoji/meow.png',
      createdAt: '2026-12-20T12:00:00.000Z'
    }
  },
  {
    id: 'seed_comment_2',
    data: {
      targetType: 'project',
      targetId: 'seeded_kaleidoscope_pen',
      parentId: '',
      content: 'Changing the turn angle to 144 degrees makes an awesome 5-point rainbow star! _rainbow-cat_ _waffle_',
      ownerId: 'astro_animator',
      authorName: 'StarlightAnimator',
      authorAvatar: '/images/emoji/rainbow-cat.png',
      createdAt: '2026-12-21T15:30:00.000Z'
    }
  },
  {
    id: 'seed_comment_3',
    data: {
      targetType: 'studio',
      targetId: 'studio_scratch_design',
      parentId: '',
      content: 'Add your shared projects to Worlds of Wonder! Can’t wait to see what everyone creates _10mil_ _pizza_',
      ownerId: 'scratchteam',
      authorName: 'ScratchTeam',
      authorAvatar: '/images/emoji/meow.png',
      createdAt: '2026-12-21T18:00:00.000Z'
    }
  }
];

const SEED_NEWS = [
  {
    id: 'news_sds_worlds',
    data: {
      title: 'New Scratch Design Studio: Worlds of Wonder!',
      summary: 'Imagine a brand-new world, build an interactive project, and share it in our featured community studio.',
      url: '/studios/studio_scratch_design',
      iconUrl: '/images/emoji/rainbow-cat.png',
      publishedAt: '2026-12-22T09:00:00.000Z'
    }
  },
  {
    id: 'news_tutorials_deck',
    data: {
      title: 'Explore Step-by-Step Interactive Tutorials',
      summary: 'Try Pong Game, Make It Fly, Animate a Name, and Video Sensing right inside the Scratch 3.0 Editor.',
      url: '/ideas',
      iconUrl: '/images/ideas/bulb-icon.svg',
      publishedAt: '2026-12-19T14:00:00.000Z'
    }
  },
  {
    id: 'news_high_contrast',
    data: {
      title: 'Color Mode & Backpack in the Editor',
      summary: 'Switch between Original and High Contrast block colors via Settings, and save your favorite sprites in your Backpack!',
      url: '/projects/editor',
      iconUrl: '/images/emoji/cool-cat.png',
      publishedAt: '2026-12-15T11:00:00.000Z'
    }
  }
];

module.exports = {
  SEED_USERS,
  SEED_PROJECTS,
  SEED_STUDIOS,
  SEED_COMMENTS,
  SEED_NEWS
};
