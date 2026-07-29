import { FaRocket, FaGraduationCap, FaBuilding, FaCode, FaTrophy, FaLightbulb } from "react-icons/fa6";
import "./MoodReel.css";

const MOCK_STORIES = [
    { id: 1, name: "Alex Chen", handle: "@cyber_ninja", icon: <FaRocket />, status: "Building IoT" },
    { id: 2, name: "Prof. Sarah", handle: "@dr_sarah", icon: <FaGraduationCap />, status: "Research Paper" },
    { id: 3, name: "Nexus Corp", handle: "@nexus_corp", icon: <FaBuilding />, status: "Client Req" },
    { id: 4, name: "Maria Garcia", handle: "@dev_maria", icon: <FaCode />, status: "Coding UI" },
    { id: 5, name: "Rohan Patel", handle: "@rohan_p", icon: <FaTrophy />, status: "Hackathon Winner" },
    { id: 6, name: "Elena Rostova", handle: "@elena_ai", icon: <FaLightbulb />, status: "AI Model" }
];

export default function MoodReel() {
    return (
        <div className="mood-reel-container">
            {MOCK_STORIES.map((story) => (
                <div key={story.id} className="story-item" title={`${story.name} - ${story.status}`}>
                    <div className="story-avatar-ring">
                        <div className="story-avatar-inner">
                            {story.name.charAt(0)}
                            <span className="story-icon-badge">{story.icon}</span>
                        </div>
                    </div>
                    <span className="story-label">{story.name.split(" ")[0]}</span>
                </div>
            ))}
        </div>
    );
}
