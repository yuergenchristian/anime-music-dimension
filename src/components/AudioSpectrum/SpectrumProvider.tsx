import { createContext, useContext, type ReactNode } from "react";
import { useVideoSpectrum, type VideoSpectrumController } from "../../hooks/useVideoSpectrum";

const noopController: VideoSpectrumController = {
	connectVideoElement: () => {},
	startSpectrum: async () => {},
	stopSpectrum: () => {}
};

const SpectrumControllerContext = createContext<VideoSpectrumController>(noopController);

type SpectrumProviderProps = {
	children: ReactNode;
};

export function SpectrumProvider({ children }: SpectrumProviderProps) {
	const controller = useVideoSpectrum(44);

	return (
		<SpectrumControllerContext.Provider value={controller}>
			{children}
		</SpectrumControllerContext.Provider>
	);
}

export function useSpectrumController() {
	return useContext(SpectrumControllerContext);
}