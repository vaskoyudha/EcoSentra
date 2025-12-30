'use client'

interface WaveDividerProps {
    position?: 'top' | 'bottom'
    fill?: string // The color of the wave (current section's color going INTO next section)
    flip?: boolean // Flip horizontally for variety
}

export default function WaveDivider({
    position = 'bottom',
    fill = 'white',
    flip = false,
}: WaveDividerProps) {
    const isTop = position === 'top'

    return (
        <div
            className={`absolute left-0 right-0 w-full overflow-hidden leading-none ${isTop ? 'top-0' : 'bottom-0'}`}
            style={{
                transform: `${isTop ? 'rotate(180deg)' : ''} ${flip ? 'scaleX(-1)' : ''}`,
                zIndex: 10,
            }}
        >
            <svg
                viewBox="0 0 1440 120"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-[60px] md:h-[80px] lg:h-[100px]"
                preserveAspectRatio="none"
            >
                <path
                    d="M0 120L60 110C120 100 240 80 360 70C480 60 600 60 720 65C840 70 960 80 1080 85C1200 90 1320 90 1380 90L1440 90V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
                    fill={fill}
                />
            </svg>
        </div>
    )
}
