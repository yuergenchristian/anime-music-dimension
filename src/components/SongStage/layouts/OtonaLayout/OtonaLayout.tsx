import type { Song } from "../../../../types/song";
import { ThemedSongLayout } from "../ThemedSongLayout/ThemedSongLayout";
import "./OtonaLayout.css";

type OtonaLayoutProps = {
	song: Song;
};

export function OtonaLayout({ song }: OtonaLayoutProps) {
	return <ThemedSongLayout song={song} />;
}