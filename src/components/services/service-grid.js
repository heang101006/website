"use client";

import { ServiceCard } from "./service-card";

export function ServiceGrid({ services, onBookService }) {
  // if (!services || services.length === 0) {
  //   return (
  //     <div className="text-center py-8 sm:py-12">
  //       <div className="text-gray-400 text-lg mb-4">No services found</div>
  //       <p className="text-gray-500">
  //         Try adjusting your filters or search criteria
  //       </p>
  //     </div>
  //   );
  // }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
      {services.map((service) => (
        <ServiceCard
          key={service.id}
          service={service}
          onBookService={onBookService}
        />
      ))}
    </div>
  );
}
