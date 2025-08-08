const axios = require('axios');
const { JSDOM } = require("jsdom");
const { Resend } = require('resend');
const {all} = require("axios");

require('dotenv').config();

const resend = new Resend(process.env.RESEND_KEY);
const allSongs = [];

async function sendEmail(song) {
    await resend.emails.send({
        from: 'Acme <onboarding@resend.dev>',
        to: ['osarumen668@gmail.com'],
        subject: 'CHFI is my bitch',
        html: `<h2>${song}</h2>`,
    });
}

function delay(min) {
    return new Promise(resolve => setTimeout(resolve, min * 60000));
}

function checkSong(song){
    if(allSongs.length === 0) {
        allSongs.push(song)
        return false;
    }

    const oldSong = allSongs.pop()

    if(oldSong === song){
        const match = allSongs.indexOf(song)
        if(match !== -1){
            return true
        }else{
            allSongs.push(song)
            console.log(allSongs)
            return false
        }
    }else{
        const match = allSongs.indexOf(song)
        allSongs.push(oldSong)
        if(match !== -1){
            return true
        }else{
            allSongs.push(song)
            console.log(allSongs)
            return false
        }
    }
}

async function sendRequests() {
    while(true) {
        try {
            const response = await axios.get("https://www.seekyoursounds.com/radio/981chfi");
            const dom = new JSDOM(response.data);
            const document = dom.window.document.body;
            const raw = document.querySelector(".listen-live-wrapper").textContent.toLowerCase();
            const song = raw.substring(6, raw.length - 11);
            checkSong(song) ? await sendEmail(song) : console.log("sad")

        } catch (err) {
            console.error("Error:", err.message);
        }

        await delay(2); // Wait 1 second between requests
    }
}

sendRequests()