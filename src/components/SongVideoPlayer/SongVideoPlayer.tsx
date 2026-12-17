import { useEffect, useRef, useState } from "react";
import type { Song } from "../../types/song";
import { formatTime } from "../../utils/formatTime";
import { useSpectrumController } from "../AudioSpectrum/SpectrumProvider";
import "./SongVideoPlayer.css";

type SongVideoPlayerProps = {
	song: Song;
	onReady?: () => void;
};

export function SongVideoPlayer({ song, onReady }: SongVideoPlayerProps) {
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const readyNotifiedRef = useRef(false);

	const {
		connectVideoElement,
		startSpectrum,
		stopSpectrum
	} = useSpectrumController();

	const [isReady, setIsReady] = useState(false);
	const [isPlaying, setIsPlaying] = useState(false);
	const [isEnded, setIsEnded] = useState(false);
	const [hasError, setHasError] = useState(false);
	const [isBuffering, setIsBuffering] = useState(false);
	const [currentTime, setCurrentTime] = useState(0);
	const [duration, setDuration] = useState(0);
	const [volume, setVolume] = useState(0.3);

	useEffect(() => {
		readyNotifiedRef.current = false;
		setIsReady(false);
		setIsPlaying(false);
		setIsEnded(false);
		setHasError(false);
		setIsBuffering(false);
		setCurrentTime(0);
		setDuration(0);
		stopSpectrum();
	}, [song.id, stopSpectrum]);

	useEffect(() => {
		connectVideoElement(videoRef.current);

		return () => {
			stopSpectrum();
			connectVideoElement(null);
		};
	}, [connectVideoElement, song.id, stopSpectrum]);

	function notifyReady() {
		setIsReady(true);
		setIsBuffering(false);

		if (!readyNotifiedRef.current) {
			readyNotifiedRef.current = true;
			onReady?.();
		}
	}

	function handleLoadedMetadata() {
		const video = videoRef.current;

		if (!video) {
			return;
		}

		setDuration(Number.isFinite(video.duration) ? video.duration : 0);
		video.volume = volume;
	}

	function handleTimeUpdate() {
		const video = videoRef.current;

		if (!video) {
			return;
		}

		setCurrentTime(video.currentTime);
	}

	async function handlePlayPause() {
		const video = videoRef.current;

		if (!video || hasError) {
			return;
		}

		if (video.paused || video.ended) {
			try {
				setIsEnded(false);
				await startSpectrum();
				await video.play();
			} catch (error) {
				console.error("Video play failed:", error);
			}

			return;
		}

		video.pause();
	}

	async function handleReplay() {
		const video = videoRef.current;

		if (!video || hasError) {
			return;
		}

		try {
			video.currentTime = 0;
			setIsEnded(false);
			await startSpectrum();
			await video.play();
		} catch (error) {
			console.error("Video replay failed:", error);
		}
	}

	function handleProgressChange(event: React.ChangeEvent<HTMLInputElement>) {
		const video = videoRef.current;
		const nextTime = Number(event.target.value);

		if (!video) {
			return;
		}

		video.currentTime = nextTime;
		setCurrentTime(nextTime);
	}

	function handleVolumeChange(event: React.ChangeEvent<HTMLInputElement>) {
		const video = videoRef.current;
		const nextVolume = Number(event.target.value);

		setVolume(nextVolume);

		if (video) {
			video.volume = nextVolume;
		}
	}

	function handleEnded() {
		setIsEnded(true);
		setIsPlaying(false);
		setIsBuffering(false);
		stopSpectrum();
	}

	function handleError() {
		setHasError(true);
		setIsReady(true);
		setIsPlaying(false);
		setIsBuffering(false);
		stopSpectrum();
		notifyReady();
	}

	return (
		<div className="song-video-player">
			<div className="song-video-frame">
				<video
					ref={videoRef}
					className="song-video"
					src={song.assets.video}
					poster={song.assets.cover}
					preload="auto"
					playsInline
					onLoadedMetadata={handleLoadedMetadata}
					onCanPlay={notifyReady}
					onCanPlayThrough={notifyReady}
					onTimeUpdate={handleTimeUpdate}
					onWaiting={() => setIsBuffering(true)}
					onPlaying={() => {
						setIsPlaying(true);
						setIsBuffering(false);
						void startSpectrum();
					}}
					onPlay={() => {
						setIsPlaying(true);
						void startSpectrum();
					}}
					onPause={() => {
						setIsPlaying(false);
						stopSpectrum();
					}}
					onEnded={handleEnded}
					onError={handleError}
				/>

				{!isReady && !hasError && (
					<div className="song-video-loading">
						<span>Loading video...</span>
					</div>
				)}

				{hasError && (
					<div className="song-video-error">
						<strong>Video file not found</strong>
						<span>{song.assets.video}</span>
					</div>
				)}

				{isEnded && !hasError && (
					<div className="song-video-ended">
						<div>
							<p>Song finished</p>
							<button type="button" onClick={handleReplay}>Replay</button>
						</div>
					</div>
				)}
			</div>

			{isBuffering && !hasError && (
				<div className="song-video-buffering">Buffering...</div>
			)}

			<div className="song-player-panel">
				<div className="song-player-header">
					<div>
						<p>{song.ui.status}</p>
						<h3>{song.title}</h3>
						<span>{song.source}</span>
					</div>

					<button
						type="button"
						className="song-play-button"
						onClick={handlePlayPause}
						disabled={hasError}
					>
						{isPlaying ? "Pause" : "Play"}
					</button>
				</div>

				<div className="song-progress-row">
					<span>{formatTime(currentTime)}</span>

					<input
						type="range"
						min="0"
						max={duration || 0}
						step="0.1"
						value={currentTime}
						disabled={!duration || hasError}
						onChange={handleProgressChange}
						aria-label="Song progress"
					/>

					<span>{formatTime(duration)}</span>
				</div>

				<div className="song-volume-row">
					<span>Volume</span>

					<input
						type="range"
						min="0"
						max="1"
						step="0.01"
						value={volume}
						disabled={hasError}
						onChange={handleVolumeChange}
						aria-label="Song volume"
					/>
				</div>
			</div>
		</div>
	);
}
