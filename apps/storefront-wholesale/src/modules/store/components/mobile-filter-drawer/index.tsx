"use client"

import React, { Fragment } from "react"
import { Dialog, DialogPanel, Transition, TransitionChild } from "@headlessui/react"
import { BrandDTO } from "@lib/data/brand"
import { HttpTypes } from "@medusajs/types"
import { useFilterParams } from "@lib/hooks/use-filter-params"
import { SortOptions } from "../refinement-list/sort-products"

interface MobileFilterDrawerProps {
  isOpen: boolean
  onClose: () => void
  categories?: HttpTypes.StoreProductCategory[]
  brands?: BrandDTO[]
  totalCount: number
  showCategoryFilter?: boolean
  showBrandFilter?: boolean
}

const SORT_OPTIONS: { value: SortOptions; label: string }[] = [
  { value: "created_at", label: "Latest Arrivals" },
  { value: "price_asc", label: "Price: Low → High" },
  { value: "price_desc", label: "Price: High → Low" },
]

const EMPTY_CATEGORIES: HttpTypes.StoreProductCategory[] = []
const EMPTY_BRANDS: BrandDTO[] = []

export default function MobileFilterDrawer({
  isOpen,
  onClose,
  categories = EMPTY_CATEGORIES,
  brands = EMPTY_BRANDS,
  totalCount,
  showCategoryFilter = true,
  showBrandFilter = true,
}: MobileFilterDrawerProps) {
  const { filters, setFilter, clearAllFilters } = useFilterParams()

  const hasActiveFilters = Boolean(
    filters.categoryId ||
      filters.brandId ||
      filters.margin ||
      filters.sortBy !== "created_at"
  )

  return (
    <Transition show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50 lg:hidden font-sans" onClose={onClose}>
        {/* Backdrop */}
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" />
        </TransitionChild>

        <div className="fixed inset-0 z-50 flex justify-end">
          <TransitionChild
            as={Fragment}
            enter="transform transition ease-in-out duration-300"
            enterFrom="translate-y-full sm:translate-y-0 sm:translate-x-full"
            enterTo="translate-y-0 sm:translate-x-0"
            leave="transform transition ease-in-out duration-300"
            leaveFrom="translate-y-0 sm:translate-x-0"
            leaveTo="translate-y-full sm:translate-y-0 sm:translate-x-full"
          >
            <DialogPanel className="w-full sm:max-w-md bg-white h-full max-h-[90vh] sm:max-h-full rounded-t-3xl sm:rounded-none flex flex-col shadow-2xl overflow-hidden mt-auto sm:mt-0">
              {/* Header */}
              <div className="flex items-center justify-between px-6 py-4 border-b border-stone-200">
                <div>
                  <h2 className="font-serif text-lg font-bold text-charcoal-900">
                    Filter &amp; Sort
                  </h2>
                  <p className="text-xs text-stone-500">
                    {totalCount} products found
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  className="p-2 -mr-2 text-stone-400 hover:text-charcoal-900 rounded-full"
                  aria-label="Close filters"
                >
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>

              {/* Scrollable Content */}
              <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
                {/* Sort By */}
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-900 mb-3">
                    Sort Products
                  </h3>
                  <div className="space-y-2">
                    {SORT_OPTIONS.map((opt) => (
                      <label
                        key={opt.value}
                        className={`flex items-center justify-between p-3 rounded-xl border text-xs font-medium cursor-pointer transition ${
                          filters.sortBy === opt.value
                            ? "border-charcoal-900 bg-sand-50 text-charcoal-900"
                            : "border-stone-200 text-stone-700 hover:border-stone-300"
                        }`}
                      >
                        <span>{opt.label}</span>
                        <input
                          type="radio"
                          aria-label={opt.label}
                          name="mobile-sort"
                          value={opt.value}
                          checked={filters.sortBy === opt.value}
                          onChange={() => setFilter("sortBy", opt.value)}
                          className="w-4 h-4 text-charcoal-900 border-stone-300 focus:ring-0"
                        />
                      </label>
                    ))}
                  </div>
                </div>

                {/* Categories */}
                {showCategoryFilter && categories.length > 0 && (
                  <div className="border-t border-stone-100 pt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-900 mb-3">
                      Wholesale Categories
                    </h3>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      <label
                        className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer ${
                          !filters.categoryId ? "bg-sand-100 font-semibold text-charcoal-900" : "text-stone-600 hover:bg-sand-50"
                        }`}
                      >
                        <span>All Categories</span>
                        <input
                          type="radio"
                          aria-label="All Categories"
                          name="mobile-category"
                          value=""
                          checked={!filters.categoryId}
                          onChange={() => setFilter("category", null)}
                          className="w-3.5 h-3.5 text-charcoal-900"
                        />
                      </label>
                      {categories.map((cat) => (
                        <label
                          key={cat.id}
                          className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer ${
                            filters.categoryId === cat.id
                              ? "bg-sand-100 font-semibold text-charcoal-900"
                              : "text-stone-600 hover:bg-sand-50"
                          }`}
                        >
                          <span className="truncate pr-2">{cat.name}</span>
                          <input
                            type="radio"
                            aria-label={cat.name}
                            name="mobile-category"
                            value={cat.id}
                            checked={filters.categoryId === cat.id}
                            onChange={() => setFilter("category", cat.id)}
                            className="w-3.5 h-3.5 text-charcoal-900"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Brands */}
                {showBrandFilter && brands.length > 0 && (
                  <div className="border-t border-stone-100 pt-5">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-900 mb-3">
                      Brands
                    </h3>
                    <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                      <label
                        className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer ${
                          !filters.brandId ? "bg-sand-100 font-semibold text-charcoal-900" : "text-stone-600 hover:bg-sand-50"
                        }`}
                      >
                        <span>All Brands</span>
                        <input
                          type="radio"
                          aria-label="All Brands"
                          name="mobile-brand"
                          value=""
                          checked={!filters.brandId}
                          onChange={() => setFilter("brand", null)}
                          className="w-3.5 h-3.5 text-charcoal-900"
                        />
                      </label>
                      {brands.map((b) => (
                        <label
                          key={b.id}
                          className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer ${
                            filters.brandId === b.id
                              ? "bg-sand-100 font-semibold text-charcoal-900"
                              : "text-stone-600 hover:bg-sand-50"
                          }`}
                        >
                          <span className="truncate pr-2">{b.name}</span>
                          <input
                            type="radio"
                            aria-label={b.name}
                            name="mobile-brand"
                            value={b.id}
                            checked={filters.brandId === b.id}
                            onChange={() => setFilter("brand", b.id)}
                            className="w-3.5 h-3.5 text-charcoal-900"
                          />
                        </label>
                      ))}
                    </div>
                  </div>
                )}

                {/* Estimated Margin Filter */}
                <div className="border-t border-stone-100 pt-5">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-charcoal-900 mb-3">
                    Retail Profit Margin
                  </h3>
                  <div className="space-y-1.5">
                    {[
                      { label: "All Margins", val: "" },
                      { label: "50%+ Retail Margin", val: "50" },
                      { label: "60%+ High Margin Deals", val: "60" },
                    ].map((item) => (
                      <label
                        key={item.val}
                        className={`flex items-center justify-between p-2 rounded-lg text-xs cursor-pointer ${
                          (filters.margin || "") === item.val
                            ? "bg-sand-100 font-semibold text-charcoal-900"
                            : "text-stone-600 hover:bg-sand-50"
                        }`}
                      >
                        <span>{item.label}</span>
                        <input
                          type="radio"
                          aria-label={item.label}
                          name="mobile-margin"
                          value={item.val}
                          checked={(filters.margin || "") === item.val}
                          onChange={() => setFilter("margin", item.val || null)}
                          className="w-3.5 h-3.5 text-charcoal-900"
                        />
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Footer */}
              <div className="p-4 border-t border-stone-200 bg-sand-50 flex items-center gap-3">
                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={clearAllFilters}
                    className="w-1/2 py-2.5 text-xs font-semibold text-stone-600 bg-white border border-stone-300 rounded-full hover:bg-stone-50 transition"
                  >
                    Reset All
                  </button>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className={`${hasActiveFilters ? "w-1/2" : "w-full"} py-2.5 text-xs font-semibold text-white bg-charcoal-900 rounded-full hover:bg-stone-800 transition shadow-xs`}
                >
                  View {totalCount} Products
                </button>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </Dialog>
    </Transition>
  )
}
