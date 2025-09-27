// Achievement.jsx
import { motion } from "framer-motion";
import { Card } from "../components/ui/card";

const Achievement = () => {
  const companies = [
    { name: "TCS", src: "src/assets/tcs.jpeg" },
    { name: "Amazon", src: "src/assets/amazon.png" },
    { name: "Autodesk", src: "src/assets/autodesk.png" },
    { name: "Oracle", src: "src/assets/oracle.png" },
    { name: "State Street Corporation", src: "src/assets/state street.png" },
    { name: "Larsen & Toubro", src: "src/assets/L&T.png" },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
        delayChildren: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        type: "spring",
        stiffness: 100
      }
    },
    hover: {
      scale: 1.05,
      rotateY: 10,
      transition: {
        type: "spring",
        stiffness: 400,
        damping: 10
      }
    }
  };

  return (
    <motion.section 
      className="py-16 px-6 bg-gradient-to-br from-blue-50 via-white to-purple-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.8 }}
    >
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <motion.div 
          className="text-center mb-16"
          initial={{ y: -40, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ 
            type: "spring",
            stiffness: 100,
            duration: 0.8 
          }}
        >
          <motion.h2 
            className="text-4xl md:text-5xl font-bold text-gray-900 mb-6"
            initial={{ scale: 0.9 }}
            animate={{ scale: 1 }}
            transition={{ delay: 0.2, type: "spring", stiffness: 100 }}
          >
            Our Top <span className="bg-clip-text text-transparent bg-gradient-to-r from-red-500 via-purple-500 to-blue-500 animate-gradient-x">Alumni</span> Placed in:
          </motion.h2>
          <motion.div 
            className="w-32 h-1.5 bg-gradient-to-r from-red-500 to-blue-500 mx-auto rounded-full"
            initial={{ width: 0 }}
            animate={{ width: 128 }}
            transition={{ delay: 0.5, duration: 1 }}
          />
        </motion.div>

        {/* Company Grid */}
        <motion.div 
          className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-6 gap-6"
          variants={containerVariants}
          initial="hidden"
          animate="visible"
        >
          {companies.map((company, index) => (
            <motion.div
              key={company.name}
              variants={itemVariants}
              whileHover="hover"
              whileTap={{ scale: 0.95 }}
              className="flex justify-center"
            >
              <Card className="p-6 shadow-lg rounded-2xl flex items-center justify-center w-full h-32 bg-white hover:shadow-2xl transition-all duration-300 border border-gray-200 hover:border-blue-300 group">
                <motion.img 
                  src={company.src} 
                  alt={company.name} 
                  className="max-h-16 max-w-full object-contain group-hover:scale-110 transition-transform duration-300 filter grayscale group-hover:grayscale-0"
                  whileHover={{ rotateZ: 5 }}
                />
              </Card>
            </motion.div>
          ))}
        </motion.div>

        {/* Stats Section */}
        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-16"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
        >
          {[
            { number: "500+", label: "Alumni Network" },
            { number: "50+", label: "Companies" },
            { number: "95%", label: "Placement Rate" }
          ].map((stat, index) => (
            <motion.div
              key={stat.label}
              className="text-center p-6 bg-white rounded-xl shadow-lg border border-gray-100"
              whileHover={{ 
                scale: 1.05,
                y: -5,
                transition: { duration: 0.3 }
              }}
            >
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                transition={{ delay: index * 0.2, type: "spring" }}
                className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-2"
              >
                {stat.number}
              </motion.div>
              <div className="text-gray-600 font-medium">{stat.label}</div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </motion.section>
  );
};

export default Achievement;