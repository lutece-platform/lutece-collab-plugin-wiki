(function() {
    'use strict';

    /**
     * Gives the style of a resized video.
     * @param {string} attributes the attributes of the directive
     * @returns {string} the style attribute, empty for the natural size
     */
    function sizeStyle(attributes) {
        const ratio = parseFloat(attributes.match(/\bratio="([\d.]+)"/)?.[1]);
        return ratio > 0 ? ' style="width:' + Math.round(Math.min(ratio, 1) * 100) + '%;max-height:none"' : '';
    }

    const markedVideo = {
        renderer: {
            /**
             * Renders a video directive as a player.
             * @param {Object} token the paragraph
             * @returns {string|boolean} the player, or false for the default rendering
             */
            paragraph: function(token) {
                const attributes = token.raw?.match(/^::video\{(.*)\}\s*$/)?.[1];
                const src = attributes?.match(/\bsrc="([^"]+)"/)?.[1];
                if (src) {
                    return '<video controls class="wiki-video"' + sizeStyle(attributes) + '>\n<source src="' + src + '">\n</video>\n';
                }
                return false;
            }
        }
    };

    window.markedVideo = markedVideo;
})();
