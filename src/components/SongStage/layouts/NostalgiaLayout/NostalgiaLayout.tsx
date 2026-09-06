import type { Song } from "../../../../types/song";
import { ThemedSongLayout } from "../ThemedSongLayout/ThemedSongLayout";
import "./NostalgiaLayout.css";

type NostalgiaLayoutProps = {
	song: Song;
};

export function NostalgiaLayout({ song }: NostalgiaLayoutProps) {
	return <ThemedSongLayout song={song} />;
}