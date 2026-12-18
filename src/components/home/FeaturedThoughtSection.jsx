
import { motion } from "framer-motion";

const categories = [
  {
    number: "01",
    title: "Creativity",
    description: "Ideas, inspiration and the process of creating something meaningful.",
    background: "#E9E1F3",
  },
  {
    number: "02",
    title: "Work & Life",
    description: "Experiences, challenges and lessons that shape the journey.",
    background: "#F0EAE2",
  },
  {
    number: "03",
    title: "Perspectives",
    description: "Questioning familiar ideas and learning to see things differently.",
    background: "#F0EAE2",
  },
  {
    number: "04",
    title: "Discoveries",
    description: "Small observations and unexpected things worth remembering.",
    background: "#E9E1F3",
  },
];

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
    },
  },
};

const itemVariants = {
  hidden: {
    opacity: 0,
    y: 35,
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.7,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

export default function FeaturedThoughtSection() {
  return (
    <section 
    id="journal-section"
    className="bg-[#fbf9f5] px-6 py-24 md:py-32">
      <div className="mx-auto max-w-6xl">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.25 }}
          variants={containerVariants}
          className="grid gap-14 md:grid-cols-[1fr_1.1fr] md:gap-20"
        >
          <motion.div variants={itemVariants}> 

            <h2 className="max-w-xl font-serif text-4xl leading-[1.2] tracking-tight text-[#241b2d] md:text-6xl">
              Not everything needs an answer.
              <span className="text-[#8064a8]">
                {" "}Some things just need a thought.
              </span>
            </h2>

            <p className="mt-7 max-w-lg text-sm leading-8 text-[#756d7c] md:text-base">
              A collection of personal essays, observations and ideas shaped
              by everyday experiences. From creativity and work to personal
              growth and the little things we often overlook.
            </p>

            <div className="mt-10 flex items-center gap-4">
              <span className="h-px w-12 bg-[#8064a8]" />
            </div>
          </motion.div>

          <motion.div
            variants={containerVariants}
            className="grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            {categories.map((category) => (
              <motion.div
                key={category.number}
                variants={itemVariants}
                whileHover={{ y: -5 }}
                transition={{ duration: 0.3 }}
                style={{ backgroundColor: category.background }}
                className="flex min-h-[210px] flex-col justify-between rounded-sm p-6 md:p-7"
              >
                <div className="flex items-center justify-between">
                  <span className="font-serif text-3xl text-[#8064a8]">
                    {category.number}
                  </span>

                  <span className="h-2 w-2 rounded-full bg-[#8064a8]" />
                </div>

                <div>
                  <h3 className="font-serif text-2xl text-[#241b2d]">
                    {category.title}
                  </h3>

                  <p className="mt-3 text-xs leading-6 text-[#756d7c]">
                    {category.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
