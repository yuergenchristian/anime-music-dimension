import type { Song } from "../../../../types/song";
import { ThemedSongLayout } from "../ThemedSongLayout/ThemedSongLayout";
import "./PetsLayout.css";

type PetsLayoutProps = {
	song: Song;
};

export function PetsLayout({ song }: PetsLayoutProps) {
	return <ThemedSongLayout song={song} />;
}