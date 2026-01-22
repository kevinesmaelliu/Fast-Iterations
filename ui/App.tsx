import { useState } from 'react'
import { Button } from '@/components/ui/button'

function App() {

    // Create a state variable to count upcoming rectangles
    const [count, setCount] = useState(0)

    /** Handles button clicks and sends data to the plugin's backend */
    function handleClick() {

        // Increase the rectangle counter
        const newCount = count + 1

        /* 
        Ask React to change the value. Don't increase the value right inside the `setCount` callback, because the state won't be updated before the next re-render and we won't be able to access the new value until then. See: https://react.dev/reference/react/useState#ive-updated-the-state-but-logging-gives-me-the-old-value
         */
        setCount(newCount)

        // Send the message to the backend
        parent.postMessage({ pluginMessage: { count: newCount } }, '*')
    }

    // Compose a gramatically correct label
    const label = count === 1
        ? `A rectangle has been created`
        : `${count} rectangles have been created`

    return <>

        {/* Render a button using Origin design system */}
        <Button
            onClick={handleClick}
            className='w-full'
        >
            Create a rectangle
        </Button>

        {/* Render a label. Show it only if some rectangles have been created */}
        {count > 0 && (
            <p className="text-xs mt-2 text-center text-muted-foreground">
                {label}
            </p>
        )}
    </>
}

export default App