import React, { useState, useEffect, useRef } from 'react';
import { Course, VideoLesson, VideoProgress } from '../types';
import { 
  X, 
  Play, 
  Pause, 
  BookmarkPlus, 
  CheckCircle, 
  ShieldCheck, 
  Clock, 
  FastForward, 
  Volume2, 
  VolumeX, 
  Maximize, 
  ChevronRight, 
  Lock,
  List
} from 'lucide-react';

interface VideoPlayerModalProps {
  course: Course;
  lesson: VideoLesson;
  videoProgress?: VideoProgress;
  watermarkText: string;
  onClose: () => void;
  onSelectLesson: (lesson: VideoLesson) => void;
  onUpdateProgress: (lessonId: string, currentTime: number, duration: number, isCompleted?: boolean) => void;
  onAddBookmark: (lesson: VideoLesson, timestamp: number, note: string) => void;
}

export const VideoPlayerModal: React.FC<VideoPlayerModalProps> = ({
  course,
  lesson,
  videoProgress,
  watermarkText,
  onClose,
  onSelectLesson,
  onUpdateProgress,
  onAddBookmark,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(lesson.durationSeconds || 600);
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [isMuted, setIsMuted] = useState(false);
  const [isCompleted, setIsCompleted] = useState(videoProgress?.isCompleted || false);
  const [showBookmarkInput, setShowBookmarkInput] = useState(false);
  const [bookmarkNote, setBookmarkNote] = useState('');
  const [resumePrompt, setResumePrompt] = useState<number | null>(null);
  const [isDrawerOpen, setIsDrawerOpen] = useState(true);

  // Initialize playback speed and resume check
  useEffect(() => {
    if (videoProgress && videoProgress.lastPositionSeconds > 10 && videoProgress.lastPositionSeconds < duration - 10) {
      setResumePrompt(videoProgress.lastPositionSeconds);
    } else {
      setResumePrompt(null);
    }
    setIsCompleted(videoProgress?.isCompleted || false);
  }, [lesson, videoProgress]);

  // Handle video element timeupdate and progress reporting
  const handleTimeUpdate = () => {
    if (!videoRef.current) return;
    const cur = videoRef.current.currentTime;
    const dur = videoRef.current.duration || duration;
    setCurrentTime(cur);
    setDuration(dur);

    // Periodically update progress every 5 seconds
    if (Math.floor(cur) % 5 === 0 && Math.floor(cur) > 0) {
      onUpdateProgress(lesson.id, cur, dur);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      setIsPlaying(false);
      onUpdateProgress(lesson.id, currentTime, duration);
    } else {
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleSpeedChange = (speed: number) => {
    setPlaybackSpeed(speed);
    if (videoRef.current) {
      videoRef.current.playbackRate = speed;
    }
  };

  const handleResume = () => {
    if (videoRef.current && resumePrompt) {
      videoRef.current.currentTime = resumePrompt;
      setCurrentTime(resumePrompt);
      setResumePrompt(null);
      videoRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleToggleComplete = () => {
    const nextComp = !isCompleted;
    setIsCompleted(nextComp);
    onUpdateProgress(lesson.id, currentTime, duration, nextComp);
  };

  const handleSaveBookmark = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookmarkNote.trim()) return;
    onAddBookmark(lesson, Math.floor(currentTime), bookmarkNote.trim());
    setBookmarkNote('');
    setShowBookmarkInput(false);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-4 bg-slate-950/90 backdrop-blur-md animate-fadeIn overflow-hidden">
      <div className="bg-slate-900 border border-slate-800 w-full max-w-6xl h-[92vh] rounded-2xl shadow-2xl flex flex-col overflow-hidden">
        
        {/* Top Video Player Bar */}
        <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
              Secure Video Player
            </span>
            <h3 className="text-sm font-bold text-slate-100 truncate max-w-lg">{lesson.title}</h3>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setIsDrawerOpen(!isDrawerOpen)}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition-colors text-xs flex items-center gap-1 px-2.5"
            >
              <List className="w-4 h-4" />
              <span className="hidden sm:inline">Curriculum</span>
            </button>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Player & Sidebar Layout */}
        <div className="flex-1 flex overflow-hidden">
          
          {/* Main Video Area */}
          <div className="flex-1 flex flex-col bg-slate-950 relative overflow-y-auto">
            
            {/* Resume Prompt Banner */}
            {resumePrompt !== null && (
              <div className="absolute top-4 left-4 right-4 z-20 bg-indigo-600/90 backdrop-blur-md text-white p-3 rounded-xl border border-indigo-400/40 shadow-xl flex items-center justify-between animate-fadeIn">
                <div className="flex items-center gap-2 text-xs">
                  <Clock className="w-4 h-4 text-indigo-200" />
                  <span>Resume video from last saved position ({formatTime(resumePrompt)})?</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleResume}
                    className="px-3 py-1 rounded-lg bg-white text-indigo-950 text-xs font-bold hover:bg-slate-100 transition-colors"
                  >
                    Resume
                  </button>
                  <button
                    onClick={() => setResumePrompt(null)}
                    className="p-1 text-indigo-200 hover:text-white"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {/* Video Container with Dynamic Watermark */}
            <div className="relative aspect-video bg-black flex items-center justify-center overflow-hidden group">
              <video
                ref={videoRef}
                src={lesson.videoUrl}
                poster={lesson.thumbnailUrl}
                onTimeUpdate={handleTimeUpdate}
                onEnded={() => {
                  setIsPlaying(false);
                  setIsCompleted(true);
                  onUpdateProgress(lesson.id, duration, duration, true);
                }}
                className="w-full h-full object-contain"
              />

              {/* SECURITY CORNER WATERMARK */}
              <div className="absolute top-4 right-4 z-10 pointer-events-none opacity-60 bg-slate-950/80 backdrop-blur-sm px-2.5 py-1 rounded border border-slate-700/60 text-[10px] font-mono text-slate-300 select-none">
                <ShieldCheck className="w-3 h-3 text-indigo-400 inline mr-1" />
                <span>{watermarkText}</span>
              </div>

              {/* Video Overlay Play Trigger */}
              {!isPlaying && (
                <button
                  onClick={togglePlay}
                  className="absolute inset-0 m-auto w-16 h-16 rounded-full bg-indigo-600/90 hover:bg-indigo-500 text-white flex items-center justify-center shadow-2xl transition-all hover:scale-110"
                >
                  <Play className="w-8 h-8 ml-1 fill-white" />
                </button>
              )}
            </div>

            {/* Controls Bar */}
            <div className="p-4 bg-slate-900 border-b border-slate-800 space-y-3">
              {/* Timeline slider */}
              <div className="flex items-center gap-3 text-xs text-slate-400 font-mono">
                <span>{formatTime(currentTime)}</span>
                <input
                  type="range"
                  min={0}
                  max={duration || 100}
                  value={currentTime}
                  onChange={handleSeek}
                  className="flex-1 h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-indigo-500"
                />
                <span>{formatTime(duration)}</span>
              </div>

              {/* Controls Row */}
              <div className="flex flex-wrap items-center justify-between gap-3 text-xs">
                
                <div className="flex items-center gap-2">
                  <button
                    onClick={togglePlay}
                    className="p-2 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 fill-white" />}
                    <span>{isPlaying ? 'Pause' : 'Play'}</span>
                  </button>

                  <button
                    onClick={() => {
                      setIsMuted(!isMuted);
                      if (videoRef.current) videoRef.current.muted = !isMuted;
                    }}
                    className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
                  >
                    {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                  </button>

                  {/* Speed Selector */}
                  <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800">
                    {[0.75, 1, 1.25, 1.5, 2].map((speed) => (
                      <button
                        key={speed}
                        onClick={() => handleSpeedChange(speed)}
                        className={`px-2 py-0.5 rounded text-[11px] font-semibold transition-colors ${
                          playbackSpeed === speed ? 'bg-indigo-600 text-white' : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {speed}x
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  {/* Bookmark Button */}
                  <button
                    onClick={() => setShowBookmarkInput(!showBookmarkInput)}
                    className="px-3 py-1.5 rounded-lg bg-slate-800 text-slate-200 hover:bg-slate-700 font-medium flex items-center gap-1.5 transition-colors"
                  >
                    <BookmarkPlus className="w-4 h-4 text-indigo-400" />
                    <span>Bookmark at {formatTime(currentTime)}</span>
                  </button>

                  {/* Mark Completed Button */}
                  <button
                    onClick={handleToggleComplete}
                    className={`px-3 py-1.5 rounded-lg font-semibold flex items-center gap-1.5 transition-all ${
                      isCompleted
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                    }`}
                  >
                    <CheckCircle className={`w-4 h-4 ${isCompleted ? 'text-emerald-400' : 'text-slate-400'}`} />
                    <span>{isCompleted ? 'Completed' : 'Mark Complete'}</span>
                  </button>
                </div>

              </div>

              {/* Bookmark Input Form */}
              {showBookmarkInput && (
                <form onSubmit={handleSaveBookmark} className="p-3 bg-slate-950 rounded-xl border border-indigo-500/30 flex gap-2 animate-fadeIn">
                  <input
                    type="text"
                    placeholder={`Note for timestamp ${formatTime(currentTime)}...`}
                    value={bookmarkNote}
                    onChange={(e) => setBookmarkNote(e.target.value)}
                    className="flex-1 bg-slate-900 border border-slate-700/80 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
                    autoFocus
                  />
                  <button
                    type="submit"
                    className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-500 text-white rounded-lg text-xs font-semibold"
                  >
                    Save Bookmark
                  </button>
                </form>
              )}

            </div>

            {/* Security Notice */}
            <div className="p-4 bg-slate-950/60 border-t border-slate-900 text-xs text-slate-400 flex items-center gap-2">
              <Lock className="w-4 h-4 text-amber-400 shrink-0" />
              <span>
                Protected Stream Mode: Direct raw video downloads are disabled to preserve instructor copyright. Streamed securely to account ID <span className="text-slate-200 font-mono">{watermarkText}</span>.
              </span>
            </div>

          </div>

          {/* Curriculum Sidebar Drawer */}
          {isDrawerOpen && (
            <div className="w-80 bg-slate-950 border-l border-slate-800 flex flex-col h-full overflow-hidden">
              <div className="p-3.5 bg-slate-900 border-b border-slate-800 font-bold text-xs text-slate-200 uppercase tracking-wider">
                Course Video List ({course.title})
              </div>

              <div className="flex-1 overflow-y-auto divide-y divide-slate-800/80">
                {course.modules.map((mod) => (
                  <div key={mod.id}>
                    <div className="p-2.5 bg-slate-900/60 font-semibold text-[11px] text-slate-400 uppercase tracking-wider">
                      {mod.title}
                    </div>
                    {mod.lessons.map((les) => {
                      const isCurrent = les.id === lesson.id;
                      return (
                        <div
                          key={les.id}
                          onClick={() => onSelectLesson(les)}
                          className={`p-3 text-xs cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                            isCurrent
                              ? 'bg-indigo-600/20 text-indigo-300 font-semibold border-l-2 border-indigo-500'
                              : 'text-slate-300 hover:bg-slate-900'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 truncate">
                            <Play className={`w-3.5 h-3.5 shrink-0 ${isCurrent ? 'text-indigo-400 fill-indigo-400' : 'text-slate-500'}`} />
                            <span className="truncate">{les.title}</span>
                          </div>
                          <span className="text-[10px] text-slate-500 font-mono">
                            {Math.floor(les.durationSeconds / 60)}m
                          </span>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
