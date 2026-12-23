import { motion } from "framer-motion";

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const projectsData = [
  {
    title: "EduStream Enterprise",
    subtitle: "Hybrid Cloud Learning Management System",
    description:
      "Secured 1st Position in University Class. Re-engineered traditional LMS architectures to solve the 'Thundering Herd' problem using asynchronous video decoupling, Amazon SQS, and dedicated EC2 Deep Worker Nodes inside a secure VPC.",
    badge: "🏆 1st Place",
    badgeColor: "from-amber-400 to-orange-500",
  },
  {
    title: "Asynchronous Video Transcoding Daemon",
    description:
      "Engineered with Python, AWS EC2, FFmpeg, and SQS. Successfully reduced client-side blocking latency by 85%.",
    badge: "⚡ -85% Latency",
    badgeColor: "from-cyan-400 to-blue-500",
  },
  {
    title: "Tayyab Chat",
    description:
      "Real-time global broadcast system achieving sub-100ms message synchronization using Cloud Firestore WebSocket streams.",
    badge: "🌍 <100ms Sync",
    badgeColor: "from-emerald-400 to-teal-500",
  },
];

export default function ProjectsSection() {
  const actionButtonClass =
    "rounded-full border border-cyan-500/20 bg-cyan-950/10 px-3 py-1.5 text-[10px] font-mono uppercase tracking-wider text-cyan-200 backdrop-blur-md transition-all duration-300 hover:border-cyan-400/60 hover:bg-cyan-950/20 hover:shadow-[0_0_16px_rgba(34,211,238,0.3)]";

  return (
    <motion.section
      id="projects"
      className="pointer-events-none relative z-20 px-6 py-16 md:px-12 md:py-24"
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
    >
      <motion.h2 
        variants={itemVariants} 
        className="font-mono text-lg font-bold tracking-wide bg-gradient-to-r from-cyan-400 via-teal-300 to-blue-400 bg-clip-text text-transparent md:text-xl"
      >
        High-Impact Projects
      </motion.h2>

      <motion.article
        variants={itemVariants}
        className="pointer-events-auto mt-8 max-w-4xl rounded-2xl border border-cyan-500/30 bg-cyan-950/15 p-6 backdrop-blur-md shadow-[0_0_32px_rgba(34,211,238,0.2)] md:p-8"
      >
        <div className="flex flex-col gap-6 md:flex-row md:items-start">
          <div className="flex-1 min-w-0">
            <p className="text-xs font-mono uppercase tracking-[0.4em] text-cyan-300/80">
              Featured Achievement
            </p>
            <h3 className="mt-3 font-mono text-lg font-semibold text-white md:text-xl">
              1st Place - AUREX '26 National Hackathon
            </h3>
            <p className="mt-2 text-xs font-mono bg-gradient-to-r from-cyan-300 to-teal-300 bg-clip-text text-transparent md:text-sm">
              Team: Coders Den | Bahria University
            </p>
            <p className="mt-4 text-sm leading-relaxed text-gray-400 md:text-base">
              Won 1st position out of 45 teams in the national web development competition. Rapidly
              prototyped and deployed a full-stack Smart City platform under extreme time pressure.
            </p>
          </div>
          <figure className="mt-6 w-full md:mt-0 md:w-1/2">
            <a
              href="https://codersden.dev"
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block overflow-hidden rounded-lg border border-cyan-500/20 transition-colors hover:border-cyan-400/60"
              aria-label="Coders Den website"
            >
              <img
                src="/hackathon-award.webp"
                alt="Tayyab Nasir receiving 1st place award at AUREX 26 National Web Development Hackathon with Team Coders Den"
                title="Tayyab Nasir receiving 1st place award at AUREX 26 National Web Development Hackathon with Team Coders Den"
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
                decoding="async"
              />
              <span className="absolute bottom-3 right-3 rounded-full border border-cyan-400/40 bg-cyan-950/70 px-2.5 py-1 text-[10px] font-mono uppercase tracking-widest text-cyan-100 shadow-[0_0_12px_rgba(34,211,238,0.35)]">
                ↗
              </span>
            </a>
          </figure>
        </div>
      </motion.article>

      <motion.div className="mt-10 max-w-4xl space-y-6" variants={containerVariants}>
        {projectsData.map((project, idx) => {
          const isEduStream = project.title === "EduStream Enterprise";
          const isTayyabChat = project.title === "Tayyab Chat";

          return (
            <motion.article
              key={idx}
              variants={itemVariants}
              className={`pointer-events-auto group relative rounded-xl border border-cyan-500/20 bg-cyan-950/10 backdrop-blur-md p-6 transition-all duration-300 hover:border-cyan-400/60 hover:bg-cyan-950/20 hover:-translate-y-2 hover:shadow-[0_0_32px_rgba(34,211,238,0.3)] md:p-8 ${
                isEduStream ? "flex flex-col gap-6 md:flex-row" : ""
              }`}
            >
              <div className="flex-1 min-w-0">
                <h3 className="font-mono text-base font-semibold text-white md:text-lg">
                  {project.title}
                </h3>
                {project.subtitle ? (
                  <p className="mt-2 text-xs font-mono bg-gradient-to-r from-cyan-300 to-teal-300 bg-clip-text text-transparent md:text-sm">
                    {project.subtitle}
                  </p>
                ) : null}
                <p className="mt-3 leading-relaxed text-gray-400 text-sm md:text-base">
                  {project.description}
                </p>
                <div
                  className={`mt-4 inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-gradient-to-r ${project.badgeColor} px-3 py-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-950 shadow-[0_0_16px_rgba(56,189,248,0.35)]`}
                >
                  {project.badge}
                </div>

                {isEduStream ? (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {[
                      "AWS VPC",
                      "Amazon SQS",
                      "EC2 Worker Daemon",
                      "Firebase FCM",
                      "Flutter",
                    ].map((tag) => (
                      <span
                        key={tag}
                        className="rounded-full border border-cyan-500/30 bg-cyan-950/20 px-3 py-1 text-[10px] font-mono uppercase tracking-wider text-cyan-200 shadow-[0_0_12px_rgba(34,211,238,0.25)]"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                ) : null}

                {isTayyabChat ? (
                  <div className="mt-4">
                    <a
                      href="https://tayyab-chat.web.app/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-block"
                    >
                      <figure className="mt-6 w-full max-w-xs">
                        <div className="group overflow-hidden rounded-lg border border-cyan-500/20 transition-colors hover:border-cyan-400/60">
                          <img
                            src="/tayyabchat-site.webp"
                            alt="Tayyab Chat live demo website preview by Tayyab Nasir showcasing real-time WebSocket messaging"
                            title="Tayyab Chat live demo website preview by Tayyab Nasir showcasing real-time WebSocket messaging"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                            loading="lazy"
                            decoding="async"
                          />
                        </div>
                        <figcaption className="mt-2 text-[10px] font-mono uppercase tracking-widest text-cyan-200">
                          Live Demo <span className="text-cyan-300">↗</span>
                        </figcaption>
                      </figure>
                    </a>
                  </div>
                ) : null}
              </div>

              {isEduStream ? (
                <figure className="mt-6 w-full md:mt-0 md:w-1/2">
                  <div className="group overflow-hidden rounded-xl border border-cyan-500/30 bg-white/5 p-1 transition-colors hover:border-cyan-400/60">
                    <img
                      src="/edustream-arch.webp"
                      alt="AWS Serverless Cloud Architecture Diagram built by Software Engineer Tayyab Nasir"
                      title="AWS Serverless Cloud Architecture Diagram built by Software Engineer Tayyab Nasir"
                      className="h-full w-full rounded-lg object-cover transition-transform duration-500 group-hover:scale-105"
                      loading="lazy"
                      decoding="async"
                    />
                  </div>
                </figure>
              ) : null}
            </motion.article>
          );
        })}
      </motion.div>
    </motion.section>
  );
}
