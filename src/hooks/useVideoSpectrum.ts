import { useCallback, useEffect, useMemo, useRef } from "react";

export type SpectrumFrame = {
	bars: number[];
	energy: number;
	isActive: boolean;
};

export type VideoSpectrumController = {
	connectVideoElement: (videoElement: HTMLVideoElement | null) => void;
	startSpectrum: () => Promise<void>;
	stopSpectrum: () => void;
};

const SPECTRUM_EVENT_NAME = "amd:spectrum-update";

function dispatchSpectrumFrame(frame: SpectrumFrame) {
	window.dispatchEvent(
		new CustomEvent<SpectrumFrame>(SPECTRUM_EVENT_NAME, {
			detail: frame
		})
	);
}

export function getSpectrumEventName() {
	return SPECTRUM_EVENT_NAME;
}

export function useVideoSpectrum(barCount = 44): VideoSpectrumController {
	const videoRef = useRef<HTMLVideoElement | null>(null);
	const audioContextRef = useRef<AudioContext | null>(null);
	const analyserRef = useRef<AnalyserNode | null>(null);
	const sourceRef = useRef<MediaElementAudioSourceNode | null>(null);
	const dataArrayRef = useRef<Uint8Array<ArrayBuffer> | null>(null);
	const animationFrameRef = useRef<number | null>(null);

	const stopSpectrum = useCallback(() => {
		if (animationFrameRef.current !== null) {
			cancelAnimationFrame(animationFrameRef.current);
			animationFrameRef.current = null;
		}

		dispatchSpectrumFrame({
			bars: Array.from({ length: barCount }, () => 8),
			energy: 0,
			isActive: false
		});
	}, [barCount]);

	const connectVideoElement = useCallback((videoElement: HTMLVideoElement | null) => {
		videoRef.current = videoElement;
	}, []);

	const readSpectrum = useCallback(() => {
		const analyser = analyserRef.current;
		const dataArray = dataArrayRef.current;

		if (!analyser || !dataArray) {
			return;
		}

		analyser.getByteFrequencyData(dataArray);

		const samplesPerBar = Math.max(1, Math.floor(dataArray.length / barCount));
		
		const bars = Array.from({ length: barCount }, (_, barIndex) => {
			const start = barIndex * samplesPerBar;
			const end = Math.min(start + samplesPerBar, dataArray.length);

			let total = 0;

			for (let index = start; index < end; index += 1) {
				total += dataArray[index];
			}

			const average = total / Math.max(1, end - start);

			return Math.min(100, Math.max(6, (average / 255) * 145));
		});

		const energy =
			bars.reduce((total, value) => total + value, 0) / bars.length;

		dispatchSpectrumFrame({
			bars,
			energy,
			isActive: true
		});

		animationFrameRef.current = requestAnimationFrame(readSpectrum);
	}, [barCount]);

	const setupAudio = useCallback(() => {
		const videoElement = videoRef.current;

		if (!videoElement) {
			return false;
		}

		const AudioContextClass =
			window.AudioContext ||
			(window as Window & typeof globalThis & {
				webkitAudioContext?: typeof AudioContext;
			}).webkitAudioContext;

		if (!AudioContextClass) {
			return false;
		}

		if (!audioContextRef.current) {
			audioContextRef.current = new AudioContextClass();
		}

		if (!analyserRef.current) {
			const analyser = audioContextRef.current.createAnalyser();

			analyser.fftSize = 2048;
			analyser.smoothingTimeConstant = 0.82;

			analyserRef.current = analyser;

			const buffer = new ArrayBuffer(analyser.frequencyBinCount);

			dataArrayRef.current = new Uint8Array(buffer);
		}

		if (!sourceRef.current) {
			sourceRef.current =
				audioContextRef.current.createMediaElementSource(videoElement);

			sourceRef.current.connect(analyserRef.current);
			analyserRef.current.connect(audioContextRef.current.destination);
		}

		return true;
	}, []);

	const startSpectrum = useCallback(async () => {
		const didSetup = setupAudio();

		if (!didSetup) {
			return;
		}

		if (audioContextRef.current?.state === "suspended") {
			await audioContextRef.current.resume();
		}

		if (animationFrameRef.current === null) {
			animationFrameRef.current = requestAnimationFrame(readSpectrum);
		}
	}, [readSpectrum, setupAudio]);

	useEffect(() => {
		return () => {
			stopSpectrum();

			sourceRef.current?.disconnect();
			analyserRef.current?.disconnect();

			if (audioContextRef.current?.state !== "closed") {
				void audioContextRef.current?.close();
			}
		};
	}, [stopSpectrum]);

	return useMemo(
		() => ({
			connectVideoElement,
			startSpectrum,
			stopSpectrum
		}),
		[connectVideoElement, startSpectrum, stopSpectrum]
	);
}