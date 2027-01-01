import React, { memo } from 'react'
import { ProgramData } from '@/types'
import { cn } from '@/lib/utils';

const yesNoUnknown = (value: boolean | null) => value === null ? "Unknown" : value ? "Yes" : "No"

const CompetitionDatabaseEntries = memo(({ dataset }: { dataset: ProgramData }) => {
   const entries = [
      {
         value: <>
            {dataset.name}
            {(dataset.source_credit || dataset.note) && (
               <div className="text-xs text-neutral-600">
                  {dataset.note}
                  {dataset.note && dataset.source_credit && " · "}
                  {dataset.source_url
                     ? <a href={dataset.source_url} target="_blank" rel="noopener noreferrer" className="underline">{dataset.source_credit}</a>
                     : dataset.source_credit}
               </div>
            )}
         </>,
         className: 'col-span-2'
      },
      { value: dataset.organization },
      { value: dataset.start_date },
      { value: dataset.end_date },
      { value: yesNoUnknown(dataset.prospective),borderClassName: cn(" w-fit px-2 rounded-lg py-1",dataset.prospective === null ? "bg-neutral-200" : dataset.prospective ? "bg-yellow-200" : "bg-blue-200")  },
      { value: dataset.domains },
      { value: yesNoUnknown(dataset.is_recurring), borderClassName: cn(" w-fit px-2 rounded-lg py-1",dataset.is_recurring === null ? "bg-neutral-200" : dataset.is_recurring ? "bg-green-300" : "bg-red-300") },
      { value: dataset.skillsets, className: 'col-span-2' },
      {
         value: dataset.apply_url && <>
            <a href={dataset.apply_url} target="_blank" rel="noopener noreferrer" aria-label={`Website for ${dataset.name}`} className="font-semibold text-blue-700 underline">Visit site</a>
            {dataset.deadline && <div className="text-xs">Apply by {dataset.deadline}</div>}
         </>
      },
   ];
   return (
      <div className='grid grid-cols-11 '>
         {entries.map((entry, index) => (
            <div
               key={index}
               className={`border-[1px] border-solid border-slate-300  w-full p-2 text-sm ${entry.className ?? ''}`}
            >
               <div className={`${entry.borderClassName ?? 'py-1'}`}>
               {entry.value}
               </div>
            </div>
         ))}
      </div>
   )
})

export default CompetitionDatabaseEntries