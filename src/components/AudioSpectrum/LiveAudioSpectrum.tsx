import { useEffect, useMemo, useState, type CSSProperties } from "react";
import { getSpectrumEventName, type SpectrumFrame } from "../../hooks/useVideoSpectrum";
import "./LiveAudioSpectrum.css";

type LiveAudioSpectrumProps = {
	className?: string;
	barCount?: number;
};

const idlePattern = [28, 54, 38, 72, 48, 86, 62, 34, 78, 44, 92, 58];

export function LiveAudioSpectrum({
	className = "",
	barCount = 44
}: LiveAudioSpectrumProps) {
	const idleBars = useMemo(
		() => Array.from({ length: barCount }, (_, index) => idlePattern[index % idlePattern.length]),
		[barCount]
	);

	const [bars, setBars] = useState(idleBars);
	const [isLive, setIsLive] = useState(false);

	useEffect(() => {
		function handleSpectrumUpdate(event: Event) {
			const spectrumEvent = event as CustomEvent<SpectrumFrame>;
			const frame = spectrumEvent.detail;

			if (!frame) {
				return;
			}

			setIsLive(frame.isActive);
			setBars(frame.isActive ? frame.bars.slice(0, barCount) : idleBars);
		}

		window.addEventListener(getSpectrumEventName(), handleSpectrumUpdate);

		return () => {
			window.removeEventListener(getSpectrumEventName(), handleSpectrumUpdate);
		};
	}, [barCount, idleBars]);

	return (
		<div className={`live-audio-spectrum ${isLive ? "is-live" : "is-idle"} ${className}`} aria-hidden="true">
			{bars.map((barHeight, index) => {
				const style = {
					"--bar-height": `${barHeight}%`,
					"--bar-delay": `${index * -0.055}s`
				} as CSSProperties;

				return <span key={index} style={style} />;
			})}
		</div>
	);
}
