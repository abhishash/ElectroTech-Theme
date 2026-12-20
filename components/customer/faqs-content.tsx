'use client'

import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion'
import { useGetFAQsQuery } from '@/redux/services/customer-api'
import HtmlRender from '../elements/html-render';

export function FAQsContent() {
    const { data: faqItems, isLoading } = useGetFAQsQuery();
    return (
        <div className="flex-1 bg-gray-50 flex flex-col overflow-hidden">
            {/* Header */}
            <div className="bg-primary-500 sticky top-0 px-4 py-3 border-b border-primary-500 shadow-sm z-10">
                <h1 className="text-xl text-white font-semibold">FAQS</h1>
            </div>

            {/* FAQs Accordion */}
            <div className="mx-auto overflow-y-auto h-[70dvh] w-full px-4 py-5 sm:px-6 sm:py-6">
                <Accordion type="single" className=" px-0" collapsible >
                    {faqItems?.map((item, index) => (
                        <div key={index} className="">
                            <AccordionItem value={item.name} className="cursor-pointer py-0 border-b border-0 border-gray-800 bg-white rounded-md last:border-b-0">
                                <AccordionTrigger className="hover:bg-gray-50 px-4 py-4 rounded-lg transition-colors">
                                    <span className="text-lg font-semibold text-foreground text-left">{item.name}</span>
                                </AccordionTrigger>
                                <AccordionContent className="px-4 pb-4 pt-0">
                                    <HtmlRender className='text-base' html={item.description} />
                                </AccordionContent>
                            </AccordionItem>
                        </div>
                    ))}
                </Accordion>
            </div>
        </div>
    )
}
