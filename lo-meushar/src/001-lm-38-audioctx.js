/* 0.38: one shared AudioContext with a playback-sized buffer (phones crackled with several low-latency contexts) */
(function(){var C=window.AudioContext||window.webkitAudioContext;if(!C||C.__lmShared)return;var shared=null;
function S(){if(!shared){try{shared=new C({latencyHint:'playback'});}catch(e){shared=new C();}try{shared.close=function(){return Promise.resolve();};}catch(e){}}return shared;}
S.prototype=C.prototype;S.__lmShared=true;window.__LM_RealAudioContext=C;window.AudioContext=S;if(window.webkitAudioContext)window.webkitAudioContext=S;})();