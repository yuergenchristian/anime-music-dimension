import type { Song } from "../../../../types/song";
import { LiveAudioSpectrum } from "../../../AudioSpectrum/LiveAudioSpectrum";
import { CharacterHero } from "../../shared/CharacterHero/CharacterHero";
import { ObservationScanOverlay } from "./components/ObservationScanOverlay/ObservationScanOverlay";
import { ObservationSkillPanel } from "./components/ObservationSkillPanel/ObservationSkillPanel";
import "./ObservationLayout.css";

type ObservationLayoutProps = {
	song: Song;
};

function scrollToSection(sectionId: string) {
	const section = document.getElementById(sectionId);

	if (!section) {
		return;
	}

	section.scrollIntoView({
		behavior: "smooth",
		block: "start"
	});
}

export function ObservationLayout({ song }: ObservationLayoutProps) {
	return (
		<div className="observation-layout">
			<div className="observation-layout__fx">
				<div className="observation-layout__vignette" />
				<div className="observation-layout__gradient" />
				<div className="observation-layout__scanlines" />
				<div className="observation-layout__grid" />
			</div>

			<ObservationScanOverlay />

			<div className="observation-layout__section-nav" aria-label="Observation section navigation">
				<button type="button" onClick={() => scrollToSection("observation-hero")}>Hero</button>
				<button type="button" onClick={() => scrollToSection("observation-spectrum")}>Spectrum</button>
				<button type="button" onClick={() => scrollToSection("observation-feature")}>Skill</button>
				<button type="button" onClick={() => scrollToSection("observation-profile")}>Profile</button>
			</div>

			<main className="observation-layout__scroll">
				<section id="observation-hero" className="observation-section observation-section--hero">
					<div className="observation-hero__content">
						<aside className="observation-info-panel">
							<div className="observation-info-panel__tag">{song.ui.label}</div>
							<h1 className="observation-info-panel__title">{song.title}</h1>
							<p className="observation-info-panel__subtitle">Observation</p>
							<h2 className="observation-info-panel__artist">{song.artist}</h2>
							<p className="observation-info-panel__description">{song.mood}</p>

							<div className="observation-info-panel__meta-list">
								<span>Mind Reading</span>
								<span>Dendro Signal</span>
								<span>Fantasy Scan</span>
							</div>
						</aside>

						<div className="observation-hero__quote-panel">
							<p>Observation Brief</p>
							<span>
								A soft dream waits inside the signal. Observe first, then understand.
							</span>
						</div>
					</div>

					<CharacterHero
						song={song}
						characterName="Nahida"
						fallbackInitial="N"
						className="observation-hero__character"
					/>

					<div className="observation-scroll-hint">
						<span>Scroll to inspect signal</span>
						<strong>↓</strong>
					</div>
				</section>

				<section id="observation-spectrum" className="observation-section observation-section--spectrum">
					<div className="observation-spectrum-card">
						<div className="observation-spectrum-card__header">
							<p>Audio Spectrum</p>
							<h2>Live Music Signal</h2>
						</div>

						<LiveAudioSpectrum className="observation-spectrum-card__bars" barCount={44} />

						<span className="observation-spectrum-card__note">
							Basic live spectrum foundation. This visual can be upgraded independently for this song later.
						</span>
					</div>
				</section>

				<section id="observation-feature" className="observation-section observation-section--feature">
					<ObservationSkillPanel />
				</section>

				<section id="observation-profile" className="observation-section observation-section--profile">
					<div className="observation-profile-card">
						<div className="observation-profile-card__header">
							<p>Character Profile</p>
							<h2>Nahida</h2>
							<span>
								A gentle observer who reads the world through dreams, emotions, and hidden signals. This slide treats the song like a small mind-reading stage where every memory becomes part of the melody.
							</span>
						</div>

						<div className="observation-profile-card__grid">
							<div>
								<p>Role</p>
								<strong>Dream Observer</strong>
								<span>Reads hidden emotions inside the song world.</span>
							</div>

							<div>
								<p>Visual Mood</p>
								<strong>Dendro Signal</strong>
								<span>Green glow, soft leaves, scan rings, and magical UI traces.</span>
							</div>

							<div>
								<p>Song Moment</p>
								<strong>KABOOM Reaction</strong>
								<span>Calm observation meets sudden cute chaos when Klee enters the scene.</span>
							</div>

							<div>
								<p>Secret Letter</p>
								<strong>M</strong>
								<span>The first hidden fragment of the secret word: MELODIA.</span>
							</div>
						</div>

						<div className="observation-profile-card__tags">
							<span>Soft Wisdom</span>
							<span>Hidden Power</span>
							<span>Dream Signal</span>
							<span>Dendro Mind</span>
						</div>
					</div>
				</section>
			</main>
		</div>
	);
}