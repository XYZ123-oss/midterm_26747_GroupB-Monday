import React, { useState, useEffect, useRef } from 'react'
import { MapPin, ChevronDown, X, Loader2, Lock } from 'lucide-react'
import api from '../services/api'

/**
 * LocationSelector - A cascading searchable combobox for Rwanda's location hierarchy
 * Province → District → Sector → Cell → Village
 * 
 * Props:
 * - value: { province, district, sector, cell, village } - Current selected values (objects with id, name)
 * - onChange: (locationData) => void - Called when selection changes
 * - requiredLevel: 'PROVINCE' | 'DISTRICT' | 'SECTOR' | 'CELL' | 'VILLAGE' - Minimum required level
 */
const LocationSelector = ({ value = {}, onChange, requiredLevel = 'PROVINCE' }) => {
    const levels = ['province', 'district', 'sector', 'cell', 'village']
    const levelLabels = {
        province: 'Province',
        district: 'District',
        sector: 'Sector',
        cell: 'Cell',
        village: 'Village'
    }

    // State for each level's options
    const [options, setOptions] = useState({
        province: [],
        district: [],
        sector: [],
        cell: [],
        village: []
    })

    // State for search/filter text at each level
    const [searchText, setSearchText] = useState({
        province: '',
        district: '',
        sector: '',
        cell: '',
        village: ''
    })

    // State for dropdown open/close
    const [openDropdown, setOpenDropdown] = useState(null)

    // Loading states
    const [loading, setLoading] = useState({
        province: false,
        district: false,
        sector: false,
        cell: false,
        village: false
    })

    // Refs for click outside handling
    const dropdownRefs = {
        province: useRef(null),
        district: useRef(null),
        sector: useRef(null),
        cell: useRef(null),
        village: useRef(null)
    }

    // Load provinces on mount
    useEffect(() => {
        loadProvinces()
    }, [])

    // Load child options when value is provided (autofill)
    useEffect(() => {
        if (value.province && options.district.length === 0) loadChildren(value.province.id, 'district')
        if (value.district && options.sector.length === 0) loadChildren(value.district.id, 'sector')
        if (value.sector && options.cell.length === 0) loadChildren(value.sector.id, 'cell')
        if (value.cell && options.village.length === 0) loadChildren(value.cell.id, 'village')
    }, [value])

    // Close dropdown when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            if (openDropdown) {
                const ref = dropdownRefs[openDropdown]
                if (ref.current && !ref.current.contains(event.target)) {
                    setOpenDropdown(null)
                }
            }
        }
        document.addEventListener('mousedown', handleClickOutside)
        return () => document.removeEventListener('mousedown', handleClickOutside)
    }, [openDropdown])

    const loadProvinces = async () => {
        setLoading(prev => ({ ...prev, province: true }))
        try {
            const res = await api.get('/locations/provinces')
            setOptions(prev => ({ ...prev, province: res.data || [] }))
        } catch (err) {
            console.error('Failed to load provinces', err)
        } finally {
            setLoading(prev => ({ ...prev, province: false }))
        }
    }

    const loadChildren = async (parentId, level) => {
        setLoading(prev => ({ ...prev, [level]: true }))
        try {
            const res = await api.get(`/locations/${parentId}/children`)
            setOptions(prev => ({ ...prev, [level]: res.data || [] }))
        } catch (err) {
            console.error(`Failed to load ${level}`, err)
        } finally {
            setLoading(prev => ({ ...prev, [level]: false }))
        }
    }

    const handleSelect = (level, location) => {
        const levelIndex = levels.indexOf(level)

        // Create new value object
        const newValue = { ...value }
        newValue[level] = location

        // Clear all subsequent levels
        for (let i = levelIndex + 1; i < levels.length; i++) {
            newValue[levels[i]] = null
            setOptions(prev => ({ ...prev, [levels[i]]: [] }))
            setSearchText(prev => ({ ...prev, [levels[i]]: '' }))
        }

        // Clear search text and close dropdown
        setSearchText(prev => ({ ...prev, [level]: '' }))
        setOpenDropdown(null)

        // Load children for the next level if it exists
        const nextLevel = levels[levelIndex + 1]
        if (nextLevel && location?.id) {
            loadChildren(location.id, nextLevel)
        }

        // Notify parent
        onChange(newValue, location)
    }

    const handleClear = (level, e) => {
        e.stopPropagation()
        const levelIndex = levels.indexOf(level)

        // Create new value object
        const newValue = { ...value }

        // Clear this level and all subsequent levels
        for (let i = levelIndex; i < levels.length; i++) {
            newValue[levels[i]] = null
            if (i > levelIndex) {
                setOptions(prev => ({ ...prev, [levels[i]]: [] }))
            }
            setSearchText(prev => ({ ...prev, [levels[i]]: '' }))
        }

        onChange(newValue, null)
    }

    const isLevelEnabled = (level) => {
        const levelIndex = levels.indexOf(level)
        if (levelIndex === 0) return true // Province always enabled
        // Previous level must be selected
        return !!value[levels[levelIndex - 1]]
    }

    const getFilteredOptions = (level) => {
        const search = searchText[level].toLowerCase()
        const levelOptions = options[level] || []
        if (!search) return levelOptions
        return levelOptions.filter(opt =>
            opt.name.toLowerCase().includes(search)
        )
    }

    const isRequired = (level) => {
        const requiredIndex = levels.indexOf(requiredLevel.toLowerCase())
        const levelIndex = levels.indexOf(level)
        return levelIndex <= requiredIndex
    }

    return (
        <div className="location-selector">
            <div className="location-selector-header">
                <MapPin size={18} />
                <span>Location</span>
            </div>
            <div className="location-selector-grid">
                {levels.map((level, index) => {
                    const enabled = isLevelEnabled(level)
                    const selected = value[level]
                    const isOpen = openDropdown === level
                    const filteredOpts = getFilteredOptions(level)
                    const required = isRequired(level)

                    return (
                        <div
                            key={level}
                            className={`location-dropdown ${!enabled ? 'disabled' : ''}`}
                            ref={dropdownRefs[level]}
                        >
                            <label className="location-label">
                                {levelLabels[level]}
                                {required && <span className="required-star">*</span>}
                            </label>
                            <div
                                className={`location-input ${isOpen ? 'open' : ''} ${selected ? 'has-value' : ''}`}
                                onClick={() => enabled && setOpenDropdown(isOpen ? null : level)}
                            >
                                {!enabled ? (
                                    <div className="location-placeholder disabled">
                                        <Lock size={14} />
                                        <span>Select {levels[index - 1]} first</span>
                                    </div>
                                ) : loading[level] ? (
                                    <div className="location-loading">
                                        <Loader2 size={14} className="spin" />
                                        <span>Loading...</span>
                                    </div>
                                ) : selected ? (
                                    <div className="location-selected">
                                        <span>{selected.name}</span>
                                        <X
                                            size={14}
                                            className="clear-btn"
                                            onClick={(e) => handleClear(level, e)}
                                        />
                                    </div>
                                ) : (
                                    <input
                                        type="text"
                                        placeholder={`Search ${levelLabels[level].toLowerCase()}...`}
                                        value={searchText[level]}
                                        onChange={(e) => {
                                            setSearchText(prev => ({ ...prev, [level]: e.target.value }))
                                            if (!isOpen) setOpenDropdown(level)
                                        }}
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            setOpenDropdown(level)
                                        }}
                                        className="location-search-input"
                                    />
                                )}
                                <ChevronDown size={16} className={`chevron ${isOpen ? 'rotate' : ''}`} />
                            </div>

                            {isOpen && enabled && (
                                <div className="location-dropdown-menu">
                                    {filteredOpts.length === 0 ? (
                                        <div className="location-no-results">
                                            {loading[level] ? 'Loading...' : 'No results found'}
                                        </div>
                                    ) : (
                                        filteredOpts.map(opt => (
                                            <div
                                                key={opt.id}
                                                className={`location-option ${selected?.id === opt.id ? 'selected' : ''}`}
                                                onClick={() => handleSelect(level, opt)}
                                            >
                                                {opt.name}
                                            </div>
                                        ))
                                    )}
                                </div>
                            )}
                        </div>
                    )
                })}
            </div>

            {/* Breadcrumb display of selected path */}
            {value.province && (
                <div className="location-breadcrumb">
                    <MapPin size={14} />
                    <span>
                        {[value.province, value.district, value.sector, value.cell, value.village]
                            .filter(Boolean)
                            .map(loc => loc.name)
                            .join(' › ')}
                    </span>
                </div>
            )}
        </div>
    )
}

export default LocationSelector
