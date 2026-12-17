import { useState } from "react";
import type { ReactNode } from "react";
import TerminalGimmick from "./TerminalComponent";
import { TerminalState } from "./types";
import Aurora from "../ui/Aurora";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "../ui/card";
import { MdOutlineSchool } from "react-icons/md";
import { PiMagnifyingGlass } from "react-icons/pi";
import { SiResearchgate } from "react-icons/si";
import { GiSpectacleLenses } from "react-icons/gi";
import { motion } from "motion/react";
import { useIsSectionInViewport } from "../viewport/viewportHooks";
import "./About.css";

const ABOUT_TABS = [
	{ state: TerminalState.skills, label: "Skills" },
	{ state: TerminalState.projects, label: "Projects" },
	{ state: TerminalState.experience, label: "Experience" },
];

function AboutSectionCard({
	className,
	title,
	description,
	content,
	icon,
}: {
	className?: string;
	title: string;
	description?: string;
	content?: ReactNode;
	icon?: ReactNode;
}) {
	return (
		<Card
			size="sm"
			className={
				"about-card w-full min-w-0 max-w-full overflow-hidden transition-all duration-300 ease-in-out " +
				(className ?? "")
			}
		>
			<CardHeader className="pb-2 min-w-0">
				<div className="flex min-w-0 items-center gap-2.5">
					{icon && <div className="about-card__icon">{icon}</div>}
					<CardTitle className="about-card__title">{title}</CardTitle>
				</div>
				{description && (
					<CardDescription className="about-card__description">
						{description}
					</CardDescription>
				)}
			</CardHeader>
			<CardContent className="about-card__content pb-1">{content}</CardContent>
		</Card>
	);
}

const AboutSection = () => {
	const isAboutVisible = useIsSectionInViewport("about", false, 0.08);
	const shouldRunAboutGraphics = isAboutVisible;
	const [terminalState, setTerminalState] = useState(TerminalState.skills);

	return (
		<section
			className="about-section relative w-full max-w-full min-h-screen h-fit snap-start overflow-hidden"
			id="about"
		>
			<div className="absolute top-0 left-0 w-full h-full">
				{shouldRunAboutGraphics && <Aurora amplitude={1.2} />}
			</div>
			<div className="about-orb about-orb--left" aria-hidden="true" />
			<div className="about-orb about-orb--right" aria-hidden="true" />

			<div className="relative z-10 flex flex-col w-full max-w-full min-h-screen lg:h-screen! items-center overflow-hidden pt-20 xl:pt-18 pb-8">
				<div
					className={`about-shell grid grid-cols-1 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]
						gap-4 md:gap-6 mx-auto my-0 lg:my-auto py-4 sm:py-6 px-3 sm:px-6 items-stretch w-full min-w-0 max-w-[90vw] min-h-[58%] 
						lg:min-h-[70vh] xl:min-h-[60vh]`}
				>
					<div
						className="about-terminal-panel w-full max-w-full mt-1 sm:mt-2 flex overflow-y-auto overflow-x-hidden thin-scrollbar flex-col mr-0 p-2 min-w-0"
						id="gimmick"
					>
						<div className="about-terminal-title">
							Live Career Snapshot
						</div>
						{shouldRunAboutGraphics && (
							<TerminalGimmick
								state={terminalState}
								className="w-full mx-auto mt-2 max-h-[60vh] lg:max-h-[70vh] xl:max-h-[85%]"
							/>
						)}
						<div
							className="about-tab-row my-auto!"
							role="tablist"
							aria-label="About terminal categories"
						>
							{ABOUT_TABS.map((tab) => {
								return (
									<button
										type="button"
										key={tab.state}
										onClick={() =>
											setTerminalState(tab.state)
										}
										className={`about-tab ${
											terminalState === tab.state
												? "about-tab--active"
												: ""
										}`}
										role="tab"
										aria-selected={
											terminalState === tab.state
										}
									>
										{tab.label}
									</button>
								);
							})}
						</div>
					</div>
					<div className="flex flex-col about-content-panel w-full max-w-full min-h-0 min-w-0 overflow-y-auto overflow-x-hidden p-2 sm:p-3">
						<motion.div
							initial={{ y: 16, opacity: 0 }}
							whileInView={{ y: 0, opacity: 1 }}
							viewport={{ once: true, amount: 0.2 }}
							transition={{ duration: 0.225 }}
						>
							<div className="about-kicker">About</div>
							<h2 className="about-title mt-0">
								Software engineer.
							</h2>
						</motion.div>
						<motion.div
							className="about-lead mt-2 sm:mt-3"
							initial={{ x: 100, opacity: 0 }}
							whileInView={{ x: 0, opacity: 1 }}
							viewport={{ once: true, amount: 0.2 }}
							transition={{ duration: 0.25, delay: 0.025 }}
						>
							Worked on backend systems and APIs. Now exploring
							machine learning, systems, and applied engineering
							problems at Waterloo. I like understanding how
							things break and how to build them better.
						</motion.div>
						<motion.div
							initial={{ y: 100, opacity: 0 }}
							whileInView={{ y: 0, opacity: 1 }}
							viewport={{ once: true, amount: 0.2 }}
							transition={{ duration: 0.275, delay: 0.1 }}
							className={`about-cards-grid thin-scrollbar grid grid-cols-1 sm:grid-cols-2
								w-full max-w-full min-w-0 gap-3 sm:gap-4 pt-2 sm:pt-4 my-auto p-1 overflow-y-auto overflow-x-hidden`}
						>
							<AboutSectionCard
								className=""
								title="Education"
								description="Current"
								icon={<MdOutlineSchool size={20} />}
								content="MEng in Electrical and Computer Engineering, University of Waterloo (2026-2027)"
							/>
							<AboutSectionCard
								className=""
								title="Focus"
								description="Engineering"
								icon={<PiMagnifyingGlass size={20} />}
								content="Experienced in designing and implementing distributed architectures."
							/>
							<AboutSectionCard
								className=""
								title="Research"
								description="Publication"
								icon={<SiResearchgate size={18} />}
								content="IEEE COMPSIF 2025"
							/>
							<AboutSectionCard
								className=""
								title="Experience"
								description="Research & Industry"
								icon={<GiSpectacleLenses size={20} />}
								content={
									<ul className="list-disc pl-5 space-y-1">
										<li>ECE 699 Research at University of Waterloo</li>
										<li>Jr Associate at Synechron</li>
										<li>
											Intern at Bharat Electronics
											Limited
										</li>
									</ul>
								}
							/>
						</motion.div>
					</div>
				</div>
			</div>
		</section>
	);
};

export default AboutSection;
