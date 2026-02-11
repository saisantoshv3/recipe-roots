
import React from 'react';
import { OriginPoint } from '../types';
import { MapPin, Clock, ChefHat } from 'lucide-react';

interface TimelineProps {
  origins: OriginPoint[];
}

const Timeline: React.FC<TimelineProps> = ({ origins }) => {
  return (
    <div className="space-y-10 relative before:content-[''] before:absolute before:left-4 before:top-2 before:bottom-2 before:w-0.5 before:bg-orange-100">
      {origins.map((origin, index) => (
        <div key={index} className="relative pl-12 group">
          <div className="absolute left-0 top-1 w-8 h-8 rounded-full bg-white border-2 border-orange-500 flex items-center justify-center z-10 group-hover:bg-orange-50 transition-colors shadow-sm">
            <ChefHat className="w-4 h-4 text-orange-600" />
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-100 shadow-sm group-hover:shadow-md transition-all group-hover:-translate-y-1">
            <div className="flex flex-wrap items-center gap-3 mb-3 text-xs font-semibold uppercase tracking-wider">
              <span className="flex items-center gap-1.5 bg-orange-50 text-orange-700 px-3 py-1 rounded-full">
                <Clock className="w-3.5 h-3.5" />
                {origin.era}
              </span>
              <span className="flex items-center gap-1.5 bg-gray-50 text-gray-600 px-3 py-1 rounded-full border border-gray-100">
                <MapPin className="w-3.5 h-3.5" />
                {origin.location}
              </span>
            </div>
            
            <p className="text-gray-800 leading-relaxed serif text-lg">
              {origin.description}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Timeline;
