import React, { useState } from "react";
import { Link } from "react-router-dom";
import { ChevronRight, Plus, Minus, Search, HelpCircle } from "lucide-react";

const FAQ = () => {
  const [activeIndex, setActiveIndex] = useState(0);

  const faqs = [
    {
      question: "How do I create a rental request?",
      answer: "To create a rental request, browse the products, select the dates you need, and click on 'Request to rent'. The seller will be notified and can then approve or decline your request."
    },
    {
      question: "Is there a security deposit required?",
      answer: "Most items have one. You see the amount before you send a request, and it comes back to your wallet when the item is returned."
    },
    {
      question: "What happens if an item is damaged?",
      answer: "If an item is damaged during the rental period, the owner can report it with photos when the item comes back. The deposit stays on hold until an admin decides who receives it."
    },
    {
      question: "How can I track my rental?",
      answer: "You can track all your active rentals in your 'My Rentals' section in your profile. You'll see the status of each request and any updates from the seller."
    },
    {
      question: "How do I list my own products for rent?",
      answer: "Listing is easy! Go to your profile, choose 'List an item', fill in the details, upload photos, and set your price. It is visible right away."
    },
    {
      question: "Can I cancel a rental request?",
      answer: "Yes, you can cancel a request as long as it hasn't been accepted by the seller."
    }
  ];

  return (
    <div className="min-h-screen bg-white font-sans pb-20">
      <div className="page pt-8">
        {/* Breadcrumb */}
        <div className="flex items-center text-xs text-muted mb-12 font-medium">
          <Link to="/" className="hover:text-navy transition-colors">
            Home
          </Link>
          <ChevronRight size={12} className="mx-1.5 opacity-50" />
          <span className="text-navy font-semibold">FAQ</span>
        </div>

        {/* Header */}
        <div className="text-center mb-16">
           <div className="inline-flex items-center gap-2 px-4 py-2 bg-tint text-violet-deep rounded-full text-xs font-bold mb-4">
              <HelpCircle size={14} />
              <span>Help Center</span>
           </div>
           <h1 className="text-4xl lg:text-5xl font-bold text-navy mb-6">Frequently Asked Questions</h1>
           <p className="text-muted max-w-lg mx-auto font-medium">
              Everything you need to know about renting and listing on Rently.
           </p>
        </div>

        {/* FAQ Accordion */}
        <div className="space-y-4">
           {faqs.map((faq, idx) => (
             <div 
               key={idx} 
               className={`border rounded-2xl transition-all duration-300 ${activeIndex === idx ? 'border-violet bg-tint/30' : 'border-line bg-white hover:border-line'}`}
             >
                <button 
                  onClick={() => setActiveIndex(activeIndex === idx ? -1 : idx)}
                  className="w-full px-6 py-5 flex items-center justify-between text-left"
                >
                   <span className={`text-sm font-bold ${activeIndex === idx ? 'text-violet-deep' : 'text-navy'}`}>
                      {faq.question}
                   </span>
                   <div className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${activeIndex === idx ? 'bg-violet-deep text-white rotate-180' : 'bg-tint text-muted'}`}>
                      {activeIndex === idx ? <Minus size={16} /> : <Plus size={16} />}
                   </div>
                </button>
                <div 
                  className={`overflow-hidden transition-all duration-300 ease-in-out ${activeIndex === idx ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'}`}
                >
                   <div className="px-6 pb-6 text-muted text-sm leading-relaxed font-medium">
                      {faq.answer}
                   </div>
                </div>
             </div>
           ))}
        </div>

        {/* Bottom Banner */}
        <div className="mt-20 bg-navy rounded-2xl p-10 text-center relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full -mr-20 -mt-20 blur-3xl transition-transform group-hover:scale-110"></div>
           <div className="absolute bottom-0 left-0 w-64 h-64 bg-tint/5 rounded-full -ml-20 -mb-20 blur-3xl transition-transform group-hover:scale-110"></div>
           
           <h2 className="text-2xl font-bold text-white mb-4">Still have questions?</h2>
           <p className="text-slate-300 mb-8 max-w-sm mx-auto text-sm">
              The contact page shows how a message form works in this demo.
           </p>
           <Link 
             to="/contact" 
             className="inline-flex bg-white text-navy px-8 py-3 rounded-full font-bold text-sm hover:bg-tint transition-colors shadow-lg"
           >
              Contact Us
           </Link>
        </div>
      </div>
    </div>
  );
};

export default FAQ;
